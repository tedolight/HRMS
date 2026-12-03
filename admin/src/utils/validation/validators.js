import { z } from 'zod';

export const emailSchema = z.string().email('Please enter a valid email address');
export const phoneSchema = z.string().min(9, 'Phone number must be at least 9 digits');

export const employeeFormSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: emailSchema,
  phone: phoneSchema,
  department: z.string().min(1, 'Please select a department'),
  designation: z.string().min(2, 'Designation / Job title is required'),
  employmentType: z.string().min(1, 'Please select employment type'),
  joinDate: z.string().min(1, 'Joining date is required'),
  salary: z.coerce.number().min(0, 'Salary must be a positive number'),
  grade: z.string().optional(),
});

export const leaveFormSchema = z.object({
  employeeId: z.string().min(1, 'Select employee'),
  leaveType: z.string().min(1, 'Select leave type'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
});

export const jobFormSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  department: z.string().min(1, 'Department is required'),
  location: z.string().min(2, 'Location is required'),
  type: z.string().min(1, 'Job type is required'),
  experience: z.string().min(1, 'Experience requirement is required'),
  deadline: z.string().min(1, 'Deadline is required'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
});

export const isNotEmpty = (val) => val !== undefined && val !== null && String(val).trim().length > 0;
export const isNumber = (val) => !isNaN(parseFloat(val)) && isFinite(val);
