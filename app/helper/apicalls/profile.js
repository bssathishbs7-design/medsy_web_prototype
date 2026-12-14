import {
  USER_DETAILS_URL,
  USER_DETAILS_UPDATE,
  // YEAR_DETAILS_PROFILE,
  SIGN_OUT_URL,
  LINK_ANOTHER_ACCOUNT_URL,
  LINK_WHATSAPP_SEND_OTP_URL,
  LINK_WHATSAPP_VERIFY_OTP_URL,
  UNLINK_ACCOUNT_URL,
  GET_TOKEN_DETAILS,
  APPLY_COUPON_API,
  CHANGE_PASSWORD,
} from "../apiurls/apiurls";

export async function getUserDetails(token) {
  return await fetch(USER_DETAILS_URL, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

// export async function getYearList(token, course) {
//   return await fetch(`${YEAR_DETAILS_PROFILE}?course=${course}`, {
//     method: 'GET',
//     headers: {
//       Authorization: token,
//     },
//   });
// }

export async function updateUserDetails(token, data) {
  return await fetch(USER_DETAILS_UPDATE, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
  });
}

export async function signOutApi(token) {
  return await fetch(SIGN_OUT_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
  });
}

export async function linkAnotherAccountApi(token, data) {
  return await fetch(LINK_ANOTHER_ACCOUNT_URL, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
  });
}

export async function linkWhatsappSendOTP(token, data) {
  return await fetch(LINK_WHATSAPP_SEND_OTP_URL, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
  });
}

export async function linkWhatsappVerifyOTP(token, data) {
  return await fetch(LINK_WHATSAPP_VERIFY_OTP_URL, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
  });
}

export async function unlinkAccountApi(token, data) {
  return await fetch(UNLINK_ACCOUNT_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify(data),
  });
}

export async function getCouponDetails(token, data) {
  return await fetch(GET_TOKEN_DETAILS, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function applyCouponApi(token, data) {
  return await fetch(APPLY_COUPON_API, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function changePasswordApi(token, data) {
  return await fetch(CHANGE_PASSWORD, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify(data),
  });
}
