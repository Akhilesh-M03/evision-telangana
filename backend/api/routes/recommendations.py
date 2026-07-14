from fastapi import APIRouter, Path, Query, status, Depends
from sqlmodel import Session

from database.session import get_session
from services.decision_engine.recommendation_service import RecommendationService

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"],
)


@router.get(
    "/",
    summary="Get all recommendations",
    description="Retrieve recommendations for all districts.",
    status_code=status.HTTP_200_OK,
)
async def get_all_recommendations(
    priority: str | None = Query(None, description="Filter by priority"),
    limit: int | None = Query(None, ge=1, description="Maximum records"),
    session: Session = Depends(get_session)
):
    recommendations = RecommendationService.get_recommendations(session)
    
    if priority:
        recommendations = [r for r in recommendations if r.get("priority_level", "").lower() == priority.lower()]
        
    if limit:
        recommendations = recommendations[:limit]

    return {
        "success": True,
        "message": "Recommendations retrieved successfully.",
        "data": recommendations,
    }


@router.get(
    "/top",
    summary="Get top recommendations",
    description="Retrieve highest-ranked districts.",
    status_code=status.HTTP_200_OK,
)
async def get_high_priority_recommendations(
    limit: int | None = Query(None, ge=1),
    session: Session = Depends(get_session)
):
    recommendations = RecommendationService.get_recommendations(session)
    
    if limit:
        recommendations = recommendations[:limit]

    return {
        "success": True,
        "message": "Top recommendations retrieved successfully.",
        "data": recommendations,
    }
    
    
@router.get(
    "/priority",
    summary="Get priority scores",
    description="Retrieve priority scores for all districts.",
    status_code=status.HTTP_200_OK,
)
async def get_priority_scores(
    session: Session = Depends(get_session)
):
    recommendations = RecommendationService.get_recommendations(session)
    
    data = []
    for r in recommendations:
        data.append({
            "district": r["district_name"],
            "priorityScore": r["priority_score"],
            "priorityLevel": r["priority_level"]
        })
        
    return {
        "success": True,
        "message": "Priority scores retrieved successfully.",
        "data": data,
    }


@router.get(
    "/summary",
    summary="Recommendation summary",
    description="Retrieve recommendation summary.",
    status_code=status.HTTP_200_OK,
)
async def get_recommendation_summary(
    session: Session = Depends(get_session)
):
    recommendations = RecommendationService.get_recommendations(session)
    
    high_priority = [r for r in recommendations if r["priority_level"] == "High"]
    scores = [r["priority_score"] for r in recommendations]
    avg = sum(scores) / len(scores) if scores else 0
    max_score = max(scores) if scores else 0

    return {
        "success": True,
        "message": "Recommendation summary retrieved successfully.",
        "data": {
            "districtCount": len(recommendations),
            "highestPriorityScore": max_score,
            "averagePriorityScore": avg,
            "highPriorityDistricts": len(high_priority),
        },
    }


@router.get(
    "/{district}",
    summary="Get recommendation by district",
    description="Retrieve recommendation for a specific district.",
    status_code=status.HTTP_200_OK,
)
async def get_recommendation_by_district(
    district: str = Path(..., description="District name"),
    session: Session = Depends(get_session)
):
    recommendation = RecommendationService.get_recommendations(session, district_name=district)

    return {
        "success": True,
        "message": "Recommendation retrieved successfully.",
        "data": recommendation[0] if recommendation else None,
    }