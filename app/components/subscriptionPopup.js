'use client';

import dynamic from 'next/dynamic';
const Modal = dynamic(() => import('@mui/material').then(mod => mod.Modal), {
  ssr: false,
});
const BillingSubscription = dynamic(() => import('./billingSubscription'), {
  ssr: false,
});


const SubscriptionPopup = ({ subscriptionOpen, setsubscriptionOpen }) => {
  return (
    <Modal
      open={subscriptionOpen}
      onClose={() => setsubscriptionOpen(false)}
      className='d-flex-full d-flex-al'
    >
     
      <BillingSubscription subscriptionOpen={subscriptionOpen} />
    </Modal>
  );
};

export default SubscriptionPopup;
