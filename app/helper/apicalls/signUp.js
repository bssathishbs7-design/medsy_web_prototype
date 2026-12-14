import {
  GET_COURSE_LIST_URL,
  GET_OTP,
  GOOGLE_SIGNUP,
  GOOGLE_LOGIN_URL,
  VERIFY_OTP_URL,
  PHONE_SIGN_UP_URL,
  PHONE_NEW_USER_VERIFY_OTP_URL,
  SIGN_UP_GENERATE_OTP_URL,
  SIGN_UP_RESEND_OTP_URL,
  RESEND_OTP_URL,
  GET_COURSE_YEAR,
  LINKEDIN_LOGIN_URL,
  LINKEDIN_SIGN_UP_URL,
  GET_ALL_INSTITUTIONS,
  GET_ALL_UNIVERSITIES,
  LOGIN_API,
  GET_FORGET_OTP_API,
  VERIFY_FORGET_OTP_API,
  FORGET_PASSWORD_CHANGE_API,
} from "../apiurls/apiurls";

export async function getCourseList() {
  return await fetch(`${GET_COURSE_LIST_URL}?default=${true}`, {
    method: "GET",
  });
}

export async function getUniversityList() {
  return await fetch(GET_ALL_UNIVERSITIES, {
    method: "GET",
  });
}

export async function getInstitutionList(university) {
  return await fetch(`${GET_ALL_INSTITUTIONS}?university=${university}`, {
    method: "GET",
  });
}

export async function getOTP(data) {
  return await fetch(GET_OTP, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function googleSignUp(data) {
  return await fetch(GOOGLE_SIGNUP, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function googleSignIn(data) {
  return await fetch(GOOGLE_LOGIN_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}
export async function linkedinSignIn(data, code) {
  return await fetch(`${LINKEDIN_LOGIN_URL}?code=${code}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}
export async function linkedinSignUp(userdata) {
  return await fetch(LINKEDIN_SIGN_UP_URL, {
    method: "POST",
    body: JSON.stringify(userdata),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function verifyOtp(data) {
  return await fetch(VERIFY_OTP_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function mobileSignUp(data) {
  return await fetch(PHONE_SIGN_UP_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function newUserVerifyOtp(data) {
  return await fetch(PHONE_NEW_USER_VERIFY_OTP_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function signUpGetOtp(data) {
  return await fetch(SIGN_UP_GENERATE_OTP_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function signUpResendOtp(data) {
  return await fetch(SIGN_UP_RESEND_OTP_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function resendOtp(data) {
  return await fetch(RESEND_OTP_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function getYearList(course) {
  return await fetch(`${GET_COURSE_YEAR}?course=${course}`, {
    method: "GET",
  });
}

export async function getCourseName(course) {
  return await fetch(`${GET_COURSE_LIST_URL}?key=${course}`, {
    method: "GET",
  });
}

export async function getInstitutionCourseList(institution) {
  return await fetch(`${GET_COURSE_LIST_URL}?institution=${institution}`, {
    method: "GET",
  });
}

export async function loginApi(data) {
  return await fetch(LOGIN_API, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function getForgetOtp(data) {
  return await fetch(GET_FORGET_OTP_API, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function verifyForgetOtp(data) {
  return await fetch(VERIFY_FORGET_OTP_API, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function forgotPasswordChange(data) {
  return await fetch(FORGET_PASSWORD_CHANGE_API, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}
