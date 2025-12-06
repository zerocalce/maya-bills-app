import type { NextPage } from 'next';
import dynamic from 'next/dynamic';
import SEO from '@/components/SEO';

const BillsPayment = dynamic(() => import('@/components/BillsPayment'), { ssr: false });

const BillsPage: NextPage = () => {
  return (
    <>
      <SEO title="Bills Payment & Cash In" description="Pay your bills and cash in quickly and securely" />
      <BillsPayment />
    </>
  );
};

export default BillsPage;
