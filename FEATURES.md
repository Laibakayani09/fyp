# Smart Visa Frontend - Implemented Features

This document outlines the features currently implemented in the Smart Visa frontend application.

## 🔐 Authentication & Security
- **User Registration**: Sign up with email, password, and basic profile details.
- **Login System**: Secure authentication using JWT (JSON Web Tokens).
- **Session Management**:
    - **Access/Refresh Token Strategy**: Automatically handles short-lived access tokens.
    - **Auto-Refresh**: API client automatically refreshes expired tokens in the background without user interruption.
    - **Secure Storage**: Tokens managed in local storage with automatic cleanup on expiry.

## 📄 Document Management System
- **Requirement Listing**: specific document requirements based on destination country (e.g., USA, UK) and phase.
- **Document Picker**: "My Documents" page showing a categorized list of required items.
- **Status Tracking**:
    - **Missing**: Documents that need to be uploaded.
    - **In Review**: Uploaded documents waiting for admin verification.
    - **Verified**: Approved documents.
    - **Action Needed**: Rejected documents with reason/feedback.
- **Smart Upload Mock-up**:
    - **AI Scanner UI**: Advanced UI showing "scanning" animations and OCR-like feedback.
    - **Real-time Feedback**: Instant visual confirmation of upload status.
    - **File Validation**: Enforces file size limits (5MB) and types (PDF, Images).

## 👤 Student Profile
- **Bio-Data**: Personal information management.
- **Education History**: Add, edit, and delete academic records.
- **Language Tests**: Manage IELTS/TOEFL scores.
- **Travel History**: Record past travel details.
- **Financial Profile**: Manage sponsor and financial proof information.

## 🛠 Technical Architecture
- **Next.js 15+**: Using the latest App Router for structured routing.
- **Centralized API Client**: Custom `apiClient` using Axios with interceptors for consistent error handling and auth injection.
- **Tailwind CSS**: Responsive, dark-mode ready styling.
- **Framer Motion**: Smooth animations for UI interactions (e.g., Document Scanner).
