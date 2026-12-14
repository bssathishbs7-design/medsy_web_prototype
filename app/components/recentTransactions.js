'use client';

import dynamic from "next/dynamic";
import React, { useEffect, useState } from 'react';
import '../styles/scss/components/recentTransactions.scss';
import { getAllTransaction } from '../helper/apicalls/components/subscriptions';
import Cookies from 'js-cookie';
import Image from 'next/image';
import CrossIcon from '../../public/assests/svg/crossIcon.svg';

const Modal = dynamic(() => import('@mui/material').then(mod => mod.Modal), { ssr: false });
const Loader = dynamic(() => import('../loading'), { ssr: false });


const RecentTransaction = ({
  previousPopup,
  setPreviousPopup,
  course,
  year,
}) => {
  const token = Cookies.get('token');
  const [transactions, setTransactions] = useState();
  const [isLoading, setIsLoading] = useState(false);

  const getAllTransactions = async () => {
    try {
      const data = await getAllTransaction(token, course, year);
      const logs2 = await data.json();
      setTransactions(logs2);
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    getAllTransactions();
  }, []);

  return (
    <Modal
      open={previousPopup}
      onClose={() => {
        setPreviousPopup(false);
      }}
      className='model-recent d-flex-full a-flex-jsc'
    >
      <div className='recent-transactions-popup d-flex-col'>
        <div className=' header d-flex-jb'>
          {isLoading && <Loader/>}
          <p className='transaction-title'>Previous Payments</p>
          <Image
            src={CrossIcon}
            alt='alt'
            width={16}
            height={16}
            onClick={() => setPreviousPopup(false)}
          />
        </div>
        <div className='transaction-details-container d-flex-col'>
          {transactions && transactions.length > 0 ? (
            transactions?.map((transaction, ind) => {
              return (
                <div className='transaction d-flex w-100' key={ind}>
                  <div className='package-box d-flex-col'>
                    <span className='plan'>
                      {
                        transaction?.user_subscription?.subscription
                          ?.subscription_tier
                      }{' '}
                      Plan
                    </span>
                    <span className='time-date'>
                      {transaction?.transaction_time.slice(4, 16)} to{' '}
                      {transaction?.user_subscription?.expiry}
                    </span>
                  </div>

                  <div className='package-box d-flex-col'>
                    <span className='amount'>
                      INR {transaction?.amount_paid}.00
                    </span>
                    <span className='paid-on'>
                      Paid on {transaction?.transaction_time.slice(4, 16)}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className='no-transaction w-100'>No Transactions Yet</div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RecentTransaction;
