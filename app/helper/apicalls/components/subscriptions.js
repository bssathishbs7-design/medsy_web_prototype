import {
  SUBSCRIPTION_URL,
  RAZORPAY_PAY,
  RAZORPAY_VERIFY,
  TRANSACTION_DETAILS,
  APPLY_PROMO_CODE_URL,
  COINS_EXCHANGE_URL,
  GET_ALL_TRANSACTIONS,
  PAID_SUBSCRIPTION_URL,
} from '../../apiurls/apiurls';

export async function getSubscriptionData(token, course, year) {
  return await fetch(
    `${SUBSCRIPTION_URL}${course && `?course=${course}`}${
      year && `&year=${year}`
    }`,
    {
      method: 'GET',
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function getPaidSubscriptionData(token, course, year) {
  return await fetch(
    `${PAID_SUBSCRIPTION_URL}${course && `?course=${course}`}${
      year && `&year=${year}`
    }`,
    {
      method: 'GET',
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function buySubscription(token, data) {
  return await fetch(`${RAZORPAY_PAY}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
  });
}

export async function applyPromoCode(token, data) {
  return await fetch(`${APPLY_PROMO_CODE_URL}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
  });
}

// export async function coinsExchange(token, data) {
//   return await fetch(
//     `${COINS_EXCHANGE_URL}`,
//     {
//       method: 'POST',
//       body: JSON.stringify(data),
//       headers: {
//         Authorization: token,
//         'Content-Type': 'application/json',
//       },
//     }
//   );
// }

export async function verifyPayment(token, data) {
  return await fetch(`${RAZORPAY_VERIFY}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
  });
}

export async function getLastTransaction(token, course, year) {
  return await fetch(
    `${TRANSACTION_DETAILS}${course && `?course=${course}`}${
      year && `&year=${year}`
    }`,
    {
      method: 'GET',
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function getAllTransaction(token, course, year) {
  return await fetch(
    `${GET_ALL_TRANSACTIONS}${course && `?course=${course}`}${
      year && `&year=${year}`
    }`,
    {
      method: 'GET',
      headers: {
        Authorization: token,
      },
    }
  );
}
