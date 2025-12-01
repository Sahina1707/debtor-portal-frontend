/**
 * API Service for Debtor Portal
 *
 * API Base URL is configured via environment variable VITE_API_BASE_URL
 * Set this in .env file at the project root
 */

// Get API base URL from environment variable, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Log API URL in development mode for debugging
if (import.meta.env.DEV) {
  console.log('API Base URL:', API_BASE_URL);
}

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  // Add auth token if available
  const token = localStorage.getItem('token');
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Admin API
export const adminApi = {
  login: async (username, password) => {
    return apiCall('/admin/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  verifyOtp: async (username, otp) => {
    return apiCall('/admin/verify-otp/', {
      method: 'POST',
      body: JSON.stringify({ username, otp }),
    });
  },

  uploadExcel: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('adminToken');

    const response = await fetch(`${API_BASE_URL}/admin/upload/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data;
  },

  getAllDebtors: async (options = {}) => {
    const token = localStorage.getItem('adminToken');
    const {
      page = 1,
      pageSize = 50,
      search = '',
      sortBy = 'created_at',
      sortOrder = 'desc',
      debtType = '',
      uploadId = ''
    } = options;

    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
      sort_by: sortBy,
      sort_order: sortOrder,
    });

    if (search) params.append('search', search);
    if (debtType) params.append('debt_type', debtType);
    if (uploadId) params.append('upload_id', uploadId);

    return apiCall(`/admin/debtors/?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  deleteDebtor: async (accountNumber) => {
    const token = localStorage.getItem('adminToken');
    return apiCall(`/admin/debtor/${accountNumber}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  getNotifications: async () => {
    const token = localStorage.getItem('adminToken');
    return apiCall('/admin/notifications/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  markNotificationRead: async (notificationId) => {
    const token = localStorage.getItem('adminToken');
    return apiCall(`/admin/notifications/${notificationId}/read/`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  markAllNotificationsRead: async () => {
    const token = localStorage.getItem('adminToken');
    return apiCall('/admin/notifications/read-all/', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  uploadQrCode: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('adminToken');

    const response = await fetch(`${API_BASE_URL}/admin/qr-code/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data;
  },

  deleteQrCode: async () => {
    const token = localStorage.getItem('adminToken');
    return apiCall('/admin/qr-code/delete/', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  getUploadHistory: async () => {
    const token = localStorage.getItem('adminToken');
    return apiCall('/admin/upload-history/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  downloadUploadFile: async (uploadId) => {
    const token = localStorage.getItem('adminToken');
    return apiCall(`/admin/upload-history/${uploadId}/download/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  uploadDebtorImages: async (files) => {
    const formData = new FormData();
    for (const file of files) {
      formData.append('images', file);
    }

    const token = localStorage.getItem('adminToken');

    const response = await fetch(`${API_BASE_URL}/admin/images/upload/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data;
  },

  getDebtorImage: async (accountNumber) => {
    const token = localStorage.getItem('adminToken');
    return apiCall(`/admin/images/${accountNumber}/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  getDebtorImagesBatch: async (accountNumbers) => {
    const token = localStorage.getItem('adminToken');
    const accounts = accountNumbers.join(',');
    return apiCall(`/admin/images/batch/?accounts=${encodeURIComponent(accounts)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  getDebtorImageUrl: (accountNumber) => {
    // Returns the direct URL to serve the image
    return `${API_BASE_URL}/admin/images/${accountNumber}/file/`;
  },

  deleteDebtorImage: async (accountNumber) => {
    const token = localStorage.getItem('adminToken');
    return apiCall(`/admin/images/${accountNumber}/delete/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  getPaymentReceiptUrl: (filename) => {
    // Returns the direct URL to serve the payment receipt
    const token = localStorage.getItem('adminToken');
    return `${API_BASE_URL}/admin/receipts/${encodeURIComponent(filename)}/?token=${encodeURIComponent(token)}`;
  },

  getPaymentReceipt: async (filename) => {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`${API_BASE_URL}/admin/receipts/${encodeURIComponent(filename)}/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // Try to parse error as JSON, fallback to status text
      try {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch receipt');
      } catch (e) {
        throw new Error(`Failed to fetch receipt: ${response.status} ${response.statusText}`);
      }
    }

    // Return the blob for download/display
    const blob = await response.blob();
    return blob;
  },
};

// Public API for settings
export const settingsApi = {
  getQrCode: async () => {
    return apiCall('/settings/qr-code/', {
      method: 'GET',
    });
  },

  getSystemSettings: async () => {
    return apiCall('/settings/system/', {
      method: 'GET',
    });
  },
};

// Super Admin API
export const superAdminApi = {
  getSystemSettings: async () => {
    const token = localStorage.getItem('adminToken');
    return apiCall('/superadmin/settings/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  updateSystemSettings: async (settings) => {
    const token = localStorage.getItem('adminToken');
    return apiCall('/superadmin/settings/update/', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    });
  },
};

// Debtor API
export const debtorApi = {
  login: async (loginValue, language = 'en', loginMethod = 'national_id') => {
    return apiCall('/debtor/login/', {
      method: 'POST',
      body: JSON.stringify({
        login_method: loginMethod,
        login_value: loginValue,
        national_id: loginValue, // For backward compatibility
        language: language
      }),
    });
  },

  verifyOtp: async (nationalId, otp) => {
    return apiCall('/debtor/verify-otp/', {
      method: 'POST',
      body: JSON.stringify({ national_id: nationalId, otp }),
    });
  },

  getAllAccounts: async () => {
    const token = localStorage.getItem('debtorToken');
    return apiCall('/debtor/accounts/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  getAccount: async (accountNumber) => {
    const token = localStorage.getItem('debtorToken');
    return apiCall(`/debtor/account/${accountNumber}/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },

  updateContact: async (accountNumber, phone, email) => {
    const token = localStorage.getItem('debtorToken');
    return apiCall(`/debtor/account/${accountNumber}/contact/`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ phone, email }),
    });
  },

  sendPaymentInterest: async (accountNumber, paymentType, paymentAmount, transactionNumber, receiptFile = null, language = 'en') => {
    const token = localStorage.getItem('debtorToken');

    // If there's a receipt file, use FormData
    if (receiptFile) {
      const formData = new FormData();
      formData.append('account_number', accountNumber);
      formData.append('payment_type', paymentType);
      formData.append('payment_amount', paymentAmount);
      formData.append('transaction_number', transactionNumber);
      formData.append('receipt', receiptFile);
      formData.append('language', language);

      const response = await fetch(`${API_BASE_URL}/debtor/payment-interest/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Payment submission failed');
      }
      return data;
    }

    // Otherwise use JSON
    return apiCall('/debtor/payment-interest/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        account_number: accountNumber,
        payment_type: paymentType,
        payment_amount: paymentAmount,
        installment_plan: transactionNumber,
        language: language,
      }),
    });
  },

  sendNotReadyToPay: async (accountNumber, reason, notes, language = 'en', preferredDate = '', preferredTime = '', preferredContactMethod = '') => {
    const token = localStorage.getItem('debtorToken');
    return apiCall('/debtor/not-ready-to-pay/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        account_number: accountNumber,
        reason: reason,
        notes: notes,
        language: language,
        preferred_contact_date: preferredDate,
        preferred_contact_time: preferredTime,
        preferred_contact_method: preferredContactMethod,
      }),
    });
  },

  savePdpaConsent: async () => {
    const token = localStorage.getItem('debtorToken');
    return apiCall('/debtor/pdpa-consent/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });
  },

  savePaymentConsent: async () => {
    const token = localStorage.getItem('debtorToken');
    return apiCall('/debtor/payment-consent/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });
  },
};

// Health check
export const healthCheck = async () => {
  return apiCall('/health/');
};

export default {
  adminApi,
  debtorApi,
  settingsApi,
  superAdminApi,
  healthCheck,
};
