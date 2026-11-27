import { services as localServices } from '../data/services';
import { API_BASE_URL } from '../config/api';

const API_URL = API_BASE_URL;

const DEFAULT_SERVICE_FIELDS = [
  {
    name: 'accountReference',
    label: 'Mobile / Consumer / Account Number',
    type: 'text',
    required: true,
    placeholder: 'Enter number or reference ID',
  },
  {
    name: 'amount',
    label: 'Amount (₹)',
    type: 'number',
    required: true,
    placeholder: 'Enter amount',
  },
];

const enrichServiceWithFields = (svc) => {
  if (!svc) return null;
  if (Array.isArray(svc.fields) && svc.fields.length > 0) return svc;

  const titleLower = (svc.title || '').toLowerCase();
  const matched =
    localServices.find((local) => String(local.id) === String(svc.id)) ||
    localServices.find((local) => {
      const localTitle = local.title.toLowerCase();
      return (
        localTitle === titleLower ||
        localTitle.includes(titleLower.split(' ')[0]) ||
        titleLower.includes(localTitle.split(' ')[0])
      );
    });

  return {
    ...svc,
    tag: svc.tag || matched?.tag || svc.category || 'Service',
    fields: matched?.fields || DEFAULT_SERVICE_FIELDS,
  };
};

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const getServices = async () => {
  try {
    const res = await fetch(`${API_URL}/services`);
    if (!res.ok) throw new Error('Failed to fetch services');
    const data = await res.json();
    return Array.isArray(data) && data.length > 0
      ? data.map(enrichServiceWithFields)
      : localServices;
  } catch (error) {
    console.warn('API unavailable or returned empty, using local services data:', error);
    return localServices;
  }
};

export const getServiceById = async (id) => {
  try {
    const res = await fetch(`${API_URL}/services/details/${id}`);
    if (!res.ok) throw new Error('Failed to fetch service');
    const data = await res.json();
    return enrichServiceWithFields(data) || localServices.find((s) => String(s.id) === String(id)) || null;
  } catch (error) {
    console.warn('API error, falling back to local service details:', error);
    return localServices.find((s) => String(s.id) === String(id)) || null;
  }
};

export const submitServiceRequest = async (requestData) => {
  const res = await fetch(`${API_URL}/services/request`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(requestData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to submit request');
  }
  return await res.json();
};
