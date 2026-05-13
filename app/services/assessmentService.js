import apiClient from "@/app/lib/apiClient";

export const assessmentService = {

  // Run a full assessment — returns matches with scores + cost_data
  // target_country: "USA" | "UK" | "CA" | "AU" | "DE"
  // target_degree_type: "Bachelors" | "Masters" | "Phd" | "Diploma"
  // target_field: optional e.g. "Computer Science"
  async runAssessment({ target_country, target_degree_type, target_field = "", max_results = 20 }) {
    const response = await apiClient.post("/api/assessments/run/", {
      target_country,
      target_degree_type,
      target_field,
      max_results,
    });
    return response.data;
  },

  // Get list of past assessments (lightweight, no matches included)
  // Returns: { count, results: [ { id, target_country, target_degree_type, overall_score, status, total_matches_found, created_at } ] }
  async getHistory() {
    const response = await apiClient.get("/api/assessments/");
    return response.data;
  },

  // Get full detail of one assessment including all matches + cost_data
  async getDetail(id) {
    const response = await apiClient.get(`/api/assessments/${id}/`);
    return response.data;
  },

  // Delete an assessment by ID
  async deleteAssessment(id) {
    await apiClient.delete(`/api/assessments/${id}/delete/`);
    return true;
  },

  // Get cost breakdown for a single program (no assessment created)
  // country must be: USA | UK | DE | CA | AU
  async getProgramCost(programId, country) {
    const response = await apiClient.get(
      `/api/assessments/cost/${programId}/?country=${country}`
    );
    return response.data;
  },

  // Get fixed visa fee + insurance info for a country
  // country must be: USA | UK | DE | CA | AU
  async getCountryCostInfo(country) {
    const response = await apiClient.get(`/api/assessments/cost-info/${country}/`);
    return response.data;
  },

  // Compare two programs head-to-head against the logged-in student's profile
  // Returns: { university_a, university_b, comparison, verdict }
  async comparePrograms(programAId, programBId) {
    const response = await apiClient.post("/api/assessments/compare/", {
      program_a_id: programAId,
      program_b_id: programBId,
    });
    return response.data;
  },

  // Search programs — used by University Compare picker and Cost Estimator modal
  // Returns: { total, page, page_size, pages, results: [ { program_id, university_name, program_name, degree_type, country, city, qs_ranking, tuition_per_year, ielts_required, acceptance_rate } ] }
  async searchPrograms({
    q = "",
    country = "",
    degree_type = "Bachelors",
    field = "",
    university = "",
    page = 1,
    page_size = 10,
  } = {}) {
    const params = new URLSearchParams();
    if (q)           params.append("q", q);
    if (country)     params.append("country", country);
    if (degree_type) params.append("degree_type", degree_type);
    if (field)       params.append("field", field);
    if (university)  params.append("university", university);
    params.append("page", page);
    params.append("page_size", page_size);
    const response = await apiClient.get(
      `/api/assessments/programs/search/?${params.toString()}`
    );
    return response.data;
  },
};
