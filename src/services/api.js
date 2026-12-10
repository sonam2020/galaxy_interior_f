
// src/services/api.js

const API_URL =
  "https://script.google.com/macros/s/AKfycbz0V45Z1nGXCJwwIrhg-Myk5OnFDjId_169k9Wa5yBe5DmX_iCEmQrQWADp502KlgkzDw/exec";

// Common GET API
async function getData(action) {
  const response = await fetch(
    `${API_URL}?action=${encodeURIComponent(action)}`
  );

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "API request failed");
  }

  return Array.isArray(result.data) ? result.data : [];
}

// GET APIs
export const getServices = () => getData("getServices");
export const getProjects = () => getData("getProjects");
export const getTestimonials = () => getData("getTestimonials");
export const getBlogs = () => getData("getBlogs");
export const getEnquiries = () => getData("getEnquiries");

// POST API: Submit Enquiry
export async function submitEnquiry(formData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      name: formData.name || "",
      email: formData.email || "",
      phone: formData.phone || "",
      service: formData.service || "",
      message: formData.message || ""
    })
  });

  if (!response.ok) {
    throw new Error("Enquiry submission failed");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Enquiry submission failed");
  }

  return result;
}
