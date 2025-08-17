'use client';

import { useState } from 'react';
import Image from 'next/image';
import axios from 'axios';
import styles from './page.module.scss';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    mobile: '',
    encryptpassword: '',
    dob: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  // Validation functions
  const validateField = (name, value) => {
    switch (name) {
      case 'firstname':
        if (!value.trim()) return 'First name is required';
        if (value.trim().length < 2) return 'First name must be at least 2 characters';
        if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'First name can only contain letters';
        return '';
      
      case 'lastname':
        if (!value.trim()) return 'Last name is required';
        if (value.trim().length < 2) return 'Last name must be at least 2 characters';
        if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'Last name can only contain letters';
        return '';
      
      case 'email':
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
        return '';
      
      case 'encryptpassword':
        if (!value) return 'Password is required';
        if (value.length < 8) return 'Password must be at least 8 characters';
        if (!/(?=.*[a-z])/.test(value)) return 'Password must contain at least one lowercase letter';
        if (!/(?=.*[A-Z])/.test(value)) return 'Password must contain at least one uppercase letter';
        if (!/(?=.*\d)/.test(value)) return 'Password must contain at least one number';
        if (!/(?=.*[@$!%*?&])/.test(value)) return 'Password must contain at least one special character';
        return '';
      
      case 'mobile':
        if (!value.trim()) return 'Mobile number is required';
        if (!/^[0-9]{10}$/.test(value.replace(/\s/g, ''))) return 'Please enter a valid 10-digit mobile number';
        return '';
      
      case 'dob':
        if (!value) return 'Date of birth is required';
        const today = new Date();
        const birthDate = new Date(value);
        if (Number.isNaN(birthDate.getTime())) return 'Invalid date of birth';
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        if (age < 13 || age > 120) return 'Please enter a valid date of birth (age 13-120)';
        return '';
      
      default:
        return '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Clear API error when user makes changes
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
      }
    });

    if (!termsAccepted) {
      newErrors.terms = 'Please accept the Terms of Service';
    }

    if (!privacyAccepted) {
      newErrors.privacy = 'Please accept the Privacy Policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError('');

    try {
      const payload = {
        firstname: formData.firstname.trim(),
        lastname: formData.lastname.trim(),
        email: formData.email.trim().toLowerCase(),
        encryptpassword: formData.encryptpassword,
        mobile: formData.mobile.replace(/\s/g, ''),
        dob: formData.dob
      };

      // Log payload for debugging (remove in production)
      console.log('Submitting signup payload:', payload);

      const response = await axios.post('/api/register', payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000 // 10 second timeout
      });

      if (response.data.success) {
        setIsSuccess(true);
        setFormData({
          firstname: '',
          lastname: '',
          email: '',
          mobile: '',
          encryptpassword: '',
          dob: ''
        });
      } else {
        setApiError(response.data.message || JSON.stringify(response.data) || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.response) {
        const data = error.response.data || {};
        // Prefer explicit upstream diagnostic fields, fallback to other fields
        let message = 'Registration failed. Please try again.';
        if (data.error && data.remoteStatus) {
          // Combined diagnostics from proxy
          message = `${data.error} (upstream ${data.remoteStatus}). ${data.remoteBody ? data.remoteBody : data.message ? data.message : ''}`;
        } else if (data.error) {
          message = data.error + (data.message ? `: ${data.message}` : '');
        } else if (data.message) {
          message = data.message;
        } else if (typeof data === 'string' && data.length) {
          message = data;
        } else {
          // fallback to stringified payload for debugging
          try {
            message = JSON.stringify(data);
          } catch (e) {
            message = 'Registration failed. See console for details.';
          }
        }
        setApiError(message);
      } else if (error.request) {
        setApiError('Network error. Please check your connection and try again.');
      } else {
        setApiError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatMobileNumber = (value) => {
    // Remove all non-digits
    const cleaned = value.replace(/\D/g, '');
    // Format as XXX XXX XXXX
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);
    if (match) {
      const parts = [match[1], match[2], match[3]].filter(Boolean);
      return parts.join(' ');
    }
    return cleaned;
  };

  const handleMobileChange = (e) => {
    const formatted = formatMobileNumber(e.target.value);
    setFormData(prev => ({
      ...prev,
      mobile: formatted
    }));
    
    if (errors.mobile) {
      setErrors(prev => ({
        ...prev,
        mobile: ''
      }));
    }
  };

  if (isSuccess) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22,4 12,14.01 9,11.01"></polyline>
            </svg>
          </div>
          <h2 className={styles.successTitle}>Registration Successful!</h2>
          <p className={styles.successMessage}>
            Thank you for signing up. Your account has been created successfully.
          </p>
          <button 
            className={styles.successButton}
            onClick={() => setIsSuccess(false)}
          >
            Sign Up Another Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      
      <div className={styles.header}>
        <div className={styles.logo}>
          <Image
            src="/lolo.png"
            alt="Atologist Logo"
            width={150}
            height={60} 
            className={styles.logoIcon}
          />
         <div className={styles.signInLink}>
          Already have an account? <a href="#">Sign In</a>
        </div>
        </div>
        
       
      </div>

      <div className={styles.content}>
        <div className={styles.formSection}>
          <div className={styles.formHeader}>
            <h1 className={styles.title}>Welcome To Atologist Infotech</h1>
            <p className={styles.subtitle}>Create your account</p>
          </div>

          <button className={styles.googleButton}>
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            
          </button>

          <div className={styles.separator}>
            <span>OR</span>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {apiError && (
              <div className={styles.errorMessage}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
                {apiError}
              </div>
            )}

            <div className={styles.row}>
              <div className={styles.fieldGroup}>
                <label htmlFor="firstname" className={styles.label}>
                  First Name
                </label>
                <input
                  type="text"
                  id="firstname"
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleInputChange}
                  className={`${styles.input} ${errors.firstname ? styles.inputError : ''}`}
                  placeholder="Enter your first name"
                  disabled={isLoading}
                />
                {errors.firstname && (
                  <span className={styles.errorText}>{errors.firstname}</span>
                )}
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="lastname" className={styles.label}>
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastname"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleInputChange}
                  className={`${styles.input} ${errors.lastname ? styles.inputError : ''}`}
                  placeholder="Enter your last name"
                  disabled={isLoading}
                />
                {errors.lastname && (
                  <span className={styles.errorText}>{errors.lastname}</span>
                )}
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.label}>
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                placeholder="Enter your email"
                disabled={isLoading}
              />
              {errors.email && (
                <span className={styles.errorText}>{errors.email}</span>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="mobile" className={styles.label}>
                Mobile
              </label>
              <input
                type="tel"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleMobileChange}
                className={`${styles.input} ${errors.mobile ? styles.inputError : ''}`}
                placeholder="Enter your mobile number"
                maxLength="12"
                disabled={isLoading}
              />
              {errors.mobile && (
                <span className={styles.errorText}>{errors.mobile}</span>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="encryptpassword" className={styles.label}>
                Password
              </label>
              <div className={styles.passwordContainer}>
                <input
                  type={showPassword ? "text" : "password"}
                  id="encryptpassword"
                  name="encryptpassword"
                  value={formData.encryptpassword}
                  onChange={handleInputChange}
                  className={`${styles.input} ${styles.passwordInput} ${errors.encryptpassword ? styles.inputError : ''}`}
                  placeholder="Enter your password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {showPassword ? (
                      <>
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </>
                    ) : (
                      <>
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </>
                    )}
                  </svg>
                </button>
              </div>
              {errors.encryptpassword && (
                <span className={styles.errorText}>{errors.encryptpassword}</span>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="dob" className={styles.label}>
                DOB
              </label>
              <input
                type="text"
                placeholder='Enter your dateofirth'
                id="dob"
                name="dob"
                value={formData.dob}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.dob ? styles.inputError : ''}`}
                disabled={isLoading}
                max={new Date().toISOString().split('T')[0]}
              />
              {errors.dob && (
                <span className={styles.errorText}>{errors.dob}</span>
              )}
            </div>

            <label  className={styles.agree}>
                I agree to
              </label>

            <div className={styles.checkboxGroup}>
              <div className={styles.checkboxItem}>
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className={styles.checkbox}
                />
                <label htmlFor="terms" className={styles.checkboxLabel}>
                  Terms of Service
                </label>
              </div>
              <div className={styles.checkboxItem}>
                <input
                  type="checkbox"
                  id="privacy"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className={styles.checkbox}
                />
                <label htmlFor="privacy" className={styles.checkboxLabel}>
                  Privacy Policy
                </label>
              </div>
            </div>
            
            {(errors.terms || errors.privacy) && (
              <span className={styles.errorText}>Please accept both Terms of Service and Privacy Policy</span>
            )}

            <button
              type="submit"
              className={`${styles.submitButton} ${isLoading ? styles.loading : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className={styles.spinner}></div>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
          
        </div>

        <div className={styles.illustrationSection}>
          <Image
            src="/vector.png"
            alt="Signup Illustration"
            width={500}
            height={600}
            className={styles.illustration}
            priority
          />
        </div>
      </div>

      <div className={styles.chatButton}>
  <svg width="112" height="112" viewBox="0 0 112 112" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_dd_2112_83)">
      <path d="M32 54C32 40.7452 42.7452 30 56 30V30C69.2548 30 80 40.7452 80 54V54C80 67.2548 69.2548 78 56 78V78C42.7452 78 32 67.2548 32 54V54Z" fill="white"/>
      <g clipPath="url(#clip0_2112_83)">
        <path d="M68 66C68 66 63.9594 64.6087 60.6911 63.495H46.946C45.32 63.495 44 62.2695 44 60.7598V44.733C44 43.2248 45.32 42 46.946 42H65.0531C66.68 42 67.9991 43.224 67.9991 44.7337V58.5367L68 66ZM64.4523 57.0135C64.3881 56.9414 64.3075 56.8818 64.2156 56.8383C64.1237 56.7949 64.0225 56.7687 63.9183 56.7613C63.8142 56.7539 63.7095 56.7655 63.6108 56.7953C63.5121 56.8252 63.4215 56.8727 63.3449 56.9348C63.3191 56.9543 60.7606 58.9455 55.9991 58.9455C51.2969 58.9455 48.6989 56.9685 48.6526 56.9325C48.5758 56.8707 48.4853 56.8236 48.3867 56.794C48.2881 56.7644 48.1835 56.753 48.0796 56.7605C47.9757 56.7681 47.8747 56.7944 47.783 56.8378C47.6913 56.8812 47.6109 56.9408 47.5469 57.0128C47.4097 57.1625 47.3426 57.3523 47.3591 57.5438C47.3736 57.7342 47.4712 57.9125 47.6317 58.0417C47.7534 58.1377 50.6634 60.4042 55.9991 60.4042C61.3357 60.4042 64.2457 58.1377 64.3674 58.0417C64.5276 57.9124 64.6249 57.7341 64.6391 57.5438C64.6557 57.3527 64.589 57.1632 64.4523 57.0135Z" fill="black"/>
      </g>
    </g>
    <defs>
      <filter id="filter0_dd_2112_83" x="0" y="0" width="112" height="112" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
        <feOffset dy="1"/>
        <feGaussianBlur stdDeviation="3"/>
        <feComposite in2="hardAlpha" operator="out"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.06 0"/>
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_2112_83"/>
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
        <feOffset dy="2"/>
        <feGaussianBlur stdDeviation="16"/>
        <feComposite in2="hardAlpha" operator="out"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.16 0"/>
        <feBlend mode="normal" in2="effect1_dropShadow_2112_83" result="effect2_dropShadow_2112_83"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_2112_83" result="shape"/>
      </filter>
      <clipPath id="clip0_2112_83">
        <rect width="24" height="24" fill="white" transform="translate(44 42)"/>
      </clipPath>
    </defs>
  </svg>
</div>

    </div>
  );
}
