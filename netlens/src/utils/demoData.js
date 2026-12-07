export const demoPresets = {
  vulnerable: {
    url: "http://api.testshop.in/v1/orders",
    status: 200,
    text: '{"orders": [{"id": 101, "total": 499}]}',
    headers: {
      "content-type": "application/json",
      "x-powered-by": "Express"
    }
  },
  secure: {
    url: "https://api.testshop.in/v1/orders",
    status: 200,
    text: '{"orders": [{"id": 101, "total": 499}]}',
    headers: {
      "content-type": "application/json",
      "strict-transport-security": "max-age=31536000",
      "content-security-policy": "default-src 'self'",
      "x-frame-options": "DENY",
      "x-content-type-options": "nosniff"
    }
  }
};