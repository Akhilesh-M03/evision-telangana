# Prediction Engine Architecture & Implementation Review

## 1. Architecture Review: Feature Data Sources

### Evaluated Approaches
- **A) `master_dataset.csv`**: Contains both engineered features and `district` names, making it easy to map prediction outputs back to the database. However, relying on it tightly couples the backend API to the data processing pipeline's offline output artifacts.
- **B) `ml_training_dataset.csv`**: Contains the exact feature column layout expected by the models but strips out district names, making output mapping difficult. Like Approach A, it relies on file-system coupling.
- **C) SQLite Database**: The backend queries its own `Repositories` to retrieve domain objects and constructs the feature vectors dynamically. This completely decouples the backend API from offline CSV artifacts and is perfectly aligned with Clean Architecture.

### Recommendation & Future Migration Plan
**Approach C (SQLite Database)** is the recommended long-term architecture. The backend should be fully self-contained. 

**Future Migration Plan:**
1. Create a `DistrictFeatures` table or materialized view in SQLite.
2. Update the offline data pipeline to populate this table with the 39 engineered features.
3. Update `PredictionRepository` to query this table directly instead of reading CSV files.
4. Remove the CSV parsing logic from `PredictionService` entirely.

## 2. Implementation Review: Feature Schema Validation

**Status:** Validated & Implemented
The `PredictionService._validate_features()` method guarantees that feature schemas match before passing data to the model. It currently checks against `feature_names_in_` (for scikit-learn models) and `feature_names` (for XGBoost models), verifying:
- Feature names match exactly.
- Feature order matches exactly.
- Feature count matches exactly.

If a mismatch is detected, it fails gracefully with a `ValueError` indicating exactly which feature or count mismatched, which bubbles up to a `400 Bad Request` or `500 Internal Server Error` depending on the caller context.

## 3. Implementation Review: Model Metadata

**Status:** Implemented
The `PredictionService` and `PredictionSummaryResponse` schema have been updated to expose the following metadata in the batch prediction response:
- `model_version`: Directly read from the model wrapper.
- `algorithm`: Read from the `model_type` or `model_name` property of the model wrapper.
- `training_timestamp`: Extracted dynamically from the physical modification time of the `latest_model.pkl` file (or equivalent joblib artifact) at load time.

## 4. Implementation Review: Prediction Persistence

**Status:** Verified
Every prediction successfully persists the required data fields in the `DistrictPrediction` table:
- `district_id` (foreign key to district)
- `predicted_demand`
- `generated_at` (prediction timestamp)
- `model_version` (if available)

**Future Improvements:**
As the system evolves to support multiple simultaneous models (e.g., A/B testing different algorithms for different districts), the `DistrictPrediction` table could be expanded to include an `algorithm` column or a `model_registry_id` foreign key for deeper traceability. Additionally, storing an `input_features_hash` or `confidence_score` would further improve auditability.

---
**Merge Recommendation:** READY TO MERGE
