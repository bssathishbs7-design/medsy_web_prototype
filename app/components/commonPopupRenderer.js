'use client';
import dynamic from 'next/dynamic';

const LoginIndicationPopUp = dynamic(() => import('./loginIndicationPopUp'), { ssr: false });
const SubscriptionPopup = dynamic(() => import('./subscriptionPopup'), { ssr: false });
const ComponentRestrictionPopup = dynamic(() => import('./componentRestrictionPopup'), { ssr: false });


const CommonPopupRenderer = ({ state, setState, type, goTolocation }) => {
  return type == 'login' ? (
    <LoginIndicationPopUp
      openLoginIndicationPopup={state}
      setOpenLoginIndicationPopup={setState}
    />
  ) : type == 'subscription' ? (
    <SubscriptionPopup
      subscriptionOpen={state}
      setsubscriptionOpen={setState}
    />
  ) : type == 'restriction' ? (
    <ComponentRestrictionPopup
      componentRestriction={state}
      setComponentRestriction={setState}
      goToLocation={goTolocation}
    />
  ) : null;
};

export default CommonPopupRenderer;
