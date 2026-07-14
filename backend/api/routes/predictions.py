from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session

from database.session import get_session
from schemas.predictions import (
    DistrictPredictionResponse,
    PredictionSummaryResponse,
)
from services.prediction_service import ModelNotTrainedError, PredictionService

router = APIRouter(
    prefix="/predictions",
    tags=["Predictions"],
)


def get_prediction_service(
    session: Session = Depends(get_session),
) -> PredictionService:
    return PredictionService(session)


@router.post(
    "/",
    summary="Generate batch predictions",
    description="Generate predictions for all districts using the latest available feature-engineered dataset.",
    response_model=PredictionSummaryResponse,
    status_code=status.HTTP_201_CREATED,
)
async def generate_predictions(
    district_id: Optional[int] = Query(
        None, description="Optional ID to regenerate prediction for a single district"
    ),
    service: PredictionService = Depends(get_prediction_service),
):
    try:
        summary = service.generate_predictions(district_id=district_id)
        return summary
    except ModelNotTrainedError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Model not trained: {str(e)}",
        )
    except FileNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Missing feature data: {str(e)}",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate predictions: {str(e)}",
        )


@router.get(
    "/latest",
    summary="Get latest predictions for all districts",
    description="Retrieve the most recent prediction for EVERY district.",
    response_model=List[DistrictPredictionResponse],
    status_code=status.HTTP_200_OK,
)
async def get_latest_predictions(
    service: PredictionService = Depends(get_prediction_service),
):
    predictions = service.get_latest_predictions()

    # Map to response model
    responses = []
    for p in predictions:
        responses.append(
            DistrictPredictionResponse(
                id=p.id,
                district_id=p.district_id,
                district_name=p.district.district_name if p.district else None,
                predicted_demand=p.predicted_demand,
                forecast_period=p.forecast_period,
                model_version=p.model_version,
                generated_at=p.generated_at,
            )
        )
    return responses


@router.get(
    "/{district_name}",
    summary="Get prediction by district name",
    description="Retrieve the latest prediction for a specific district.",
    response_model=DistrictPredictionResponse,
    status_code=status.HTTP_200_OK,
)
async def get_prediction_by_district(
    district_name: str, service: PredictionService = Depends(get_prediction_service)
):
    prediction = service.get_district_prediction(district_name)
    if not prediction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No predictions found for district '{district_name}'",
        )

    return DistrictPredictionResponse(
        id=prediction.id,
        district_id=prediction.district_id,
        district_name=(
            prediction.district.district_name if prediction.district else district_name
        ),
        predicted_demand=prediction.predicted_demand,
        forecast_period=prediction.forecast_period,
        model_version=prediction.model_version,
        generated_at=prediction.generated_at,
    )
