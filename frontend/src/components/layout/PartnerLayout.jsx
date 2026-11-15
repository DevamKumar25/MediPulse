import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import BottomNav from './BottomNav';

const PartnerLayout = () => {
  return (
    <div className="flex min-h-screen bg-page text-textDark">
      {/* Desktop/Tablet Left Sidebar */}
      <Sidebar isPartner={true} />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-6">
        <TopNav />
        <main className="flex-1 px-4 md:px-8 py-5 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav isPartner={true} />
    </div>
  );
};

export default PartnerLayout;
