const API_URL =
  "https://script.google.com/macros/s/AKfycbz0V45Z1nGXCJwwIrhg-Myk5OnFDjId_169k9Wa5yBe5DmX_iCEmQrQWADp502KlgkzDw/exec";

async function getData(action) {
  const url = `${API_URL}?action=${encodeURIComponent(action)}&_=${Date.now()}`;
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`${action}: server returned ${res.status}`);
  const json = await res.json();
  if (!json || !json.success) throw new Error(json?.message || `${action} failed`);
  return Array.isArray(json.data) ? json.data : [];
}

export const getServices     = () => getData("getServices");
export const getProjects     = () => getData("getProjects");
export const getTestimonials = () => getData("getTestimonials");
export const getBlogs        = () => getData("getBlogs");
export const getEnquiries    = () => getData("getEnquiries");

export async function submitEnquiry(formData) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(formData),
  });
  if (!res.ok) throw new Error("Enquiry submission failed");
  return await res.json();
}
