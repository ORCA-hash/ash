
import React, { Suspense, lazy } from 'react';
import Dashboard from './components/Dashboard';
import TasksPage from './components/tasks/TasksPage';
import type { User, OnboardingStepConfig, ClientProfile, Notification } from './types';
import { NotificationType } from './types';
import Logo from './components/Logo';
import OnboardingStep from './components/OnboardingStep';
import SidebarEditor from './components/SidebarEditor';
import { onboardingSteps } from './config/onboardingConfig';
import ClientsPage from './components/clients/ClientsPage';
import ChatPage from './components/chat/ChatPage';
import * as storageService from './services/storageService';
import CampaignsPage from './components/campaigns/CampaignsPage';
import ResourcesPage from './components/resources/ResourcesPage';
import ImpersonationBanner from './components/ui/ImpersonationBanner';
import NotificationBell from './components/notifications/NotificationBell';
import { mockNotifications } from './config/mockNotifications';
import UserProfileDropdown from './components/ui/UserProfileDropdown';
import DashboardIcon from './components/icons/DashboardIcon';
import TasksIcon from './components/icons/TasksIcon';
import ChatIcon from './components/icons/ChatIcon';
import BrainIcon from './components/icons/BrainIcon';
import ClientsIcon from './components/icons/ClientsIcon';
import InvoiceIcon from './components/icons/InvoiceIcon';
import ReportsIcon from './components/icons/ReportsIcon';

// Lazy load page components for code-splitting
const InvoicesPage = lazy(() => import('./components/invoices/InvoicesPage'));
const ReportsPage = lazy(() => import('./components/reports/ReportsPage'));
const SettingsPage = lazy(() => import('./components/settings/SettingsPage'));

// A simple loading placeholder for Suspense
const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-full">
        <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);


const initialUser: User = {
  firstName: 'Alex',
  lastName: 'Reid',
  agencyName: 'YourAgency',
  email: 'alex@youragency.com',
  role: 'admin', // Set to 'admin' to show the agency-facing view
  avatarUrl: `https://api.dicebear.com/8.x/lorelei/svg?seed=Alex`,
  settings: {
    theme: 'dark',
    notifications: {
      email: true,
      push: false,
    },
    notificationPreferences: {
      [NotificationType.NEW_INVOICE]: { inApp: true, email: true },
      [NotificationType.NEW_APPROVAL_REQUEST]: { inApp: true, email: false },
      [NotificationType.NEW_CHAT_MESSAGE]: { inApp: true, email: false },
      [NotificationType.NEW_RESOURCE]: { inApp: false, email: true },
      [NotificationType.CREATIVE_APPROVED]: { inApp: true, email: true },
      [NotificationType.INVOICE_PAID]: { inApp: true, email: true },
      [NotificationType.CLIENT_ONBOARDED]: { inApp: true, email: true },
    },
    chatNotifications: 'mentions',
    chatSound: true,
  }
};

// --- Navigation Config ---
const clientNavItems = [
  { name: 'Dashboard', icon: DashboardIcon },
  { name: 'Invoices', icon: InvoiceIcon },
  { name: 'Chat', icon: ChatIcon },
];

const adminNavItems = [
  { name: 'Dashboard', icon: DashboardIcon },
  { name: 'Tasks', icon: TasksIcon },
  { name: 'Clients', icon: ClientsIcon },
  { name: 'Chat', icon: ChatIcon },
  { name: 'Invoices', icon: InvoiceIcon },
  { name: 'Brain', icon: BrainIcon },
  { name: 'Reports', icon: ReportsIcon },
];

const NavLink: React.FC<{
  item: typeof clientNavItems[0];
  isActive: boolean;
  onClick: () => void;
}> = ({ item, isActive, onClick }) => {
  const Icon = item.icon;
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center h-16 gap-2 px-2 text-sm font-medium border-b-2 transition-colors duration-200 ${
        isActive
          ? 'border-indigo-500 text-white'
          : 'border-transparent text-gray-400 hover:text-white'
      }`}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon className="h-5 w-5" />
      <span>{item.name}</span>
    </a>
  );
};


const App: React.FC = () => {
  const [appMode, setAppMode] = React.useState<'onboarding' | 'portal'>('portal');
  const [activeView, setActiveView] = React.useState('Dashboard');
  const [user, setUser] = React.useState<User>(initialUser);
  
  // Onboarding state
  const [currentStep, setCurrentStep] = React.useState(0);
  const [stepsConfig, setStepsConfig] = React.useState<OnboardingStepConfig[]>(onboardingSteps);
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const [onboardingData, setOnboardingData] = React.useState<Partial<ClientProfile['insights']>>({});
  const [onboardingClientId, setOnboardingClientId] = React.useState<string | null>(null);

  // CRM state
  const [clients, setClients] = React.useState<ClientProfile[]>([]);
  const [preSelectedClientId, setPreSelectedClientId] = React.useState<string | null>(null);

  // Agency "View as Client" state
  const [impersonatedClient, setImpersonatedClient] = React.useState<ClientProfile | null>(null);
  
  // Notification state
  const [notifications, setNotifications] = React.useState<Notification[]>([]);

  React.useEffect(() => {
    // Load clients from storage service on mount
    const loadedClients = storageService.getAllClients();
    setClients(loadedClients);
    // Load mock notifications
    setNotifications(mockNotifications);
  }, []);

  React.useEffect(() => {
    // Clear pre-selection when navigating away from clients page
    if (activeView !== 'Clients') {
      setPreSelectedClientId(null);
    }
  }, [activeView]);
  
  // --- NOTIFICATION HANDLERS ---
  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (notification: Notification) => {
    handleMarkAsRead(notification.id);
    setActiveView(notification.linkTo);
  };


  const handleClientSelectFromDashboard = (clientId: string) => {
    setPreSelectedClientId(clientId);
    setActiveView('Clients');
  };
  
  const handleImpersonateClient = (client: ClientProfile) => {
    if (user.role === 'client') return;
    setImpersonatedClient(client);
    setActiveView('Dashboard');
  };

  const handleExitImpersonation = () => {
    setImpersonatedClient(null);
    setActiveView('Dashboard');
  };

  const displayUser = React.useMemo((): User => {
      if (!impersonatedClient) {
          return user;
      }
      const primaryContact = impersonatedClient.contacts.find(c => c.isPrimary);
      const [firstName, ...lastNameParts] = (primaryContact?.name || impersonatedClient.company.name).split(' ');
      return {
          firstName,
          lastName: lastNameParts.join(' '),
          email: primaryContact?.email || `viewing@${impersonatedClient.id}.com`,
          avatarUrl: impersonatedClient.company.logoUrl,
          role: 'client',
          settings: user.settings
      };
  }, [user, impersonatedClient]);

  const handleUpdateOnboardingData = (update: Partial<ClientProfile['insights']>) => {
    setOnboardingData(prev => ({ ...prev, ...update }));
  };

  const handleClientProfileCreation = (formInsights: Omit<ClientProfile['insights'], 'businessManagerId'>) => {
    const combinedInsights = { ...onboardingData, ...formInsights };
    const companyName = (formInsights as any).companyName;

    if (!companyName) {
        console.error("Company name is missing, cannot create client profile.");
        return;
    }

    const newProfile = storageService.createClientFromOnboarding(companyName, combinedInsights);
    
    setClients(prev => [...prev.filter(c => c.id !== newProfile.id), newProfile]);
    setOnboardingClientId(newProfile.id);
  };

  const handleNextStep = () => {
    if (currentStep === 4 && onboardingClientId) {
      const client = storageService.getClient(onboardingClientId);
      if (client) {
        client.onboardingStage = 'Active';
        client.status = 'Active';
        storageService.saveClient(client);
        setClients(storageService.getAllClients());
      }
    }
    if (currentStep < stepsConfig.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleFinalStep = () => {
    setAppMode('portal');
    setActiveView('Dashboard');
  };
  
  const handleUpdateVideo = (newVideoId: string) => {
    const updatedSteps = [...stepsConfig];
    updatedSteps[currentStep].videoId = newVideoId;
    setStepsConfig(updatedSteps);
  };

  const handleUpdateCalendarUrl = (newUrl: string) => {
    const updatedSteps = [...stepsConfig];
    updatedSteps[currentStep].calendarUrlForDisplay = newUrl;
    setStepsConfig(updatedSteps);
  };

  if (appMode === 'onboarding') {
    const currentStepConfig = stepsConfig[currentStep];
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
        <header className="absolute top-0 left-0 w-full p-4 sm:p-6 lg:p-8">
          <Logo />
        </header>
        
        <main className="w-full max-w-4xl px-4">
           <OnboardingStep
              key={currentStep}
              stepNumber={currentStep + 1}
              stepConfig={currentStepConfig}
              isLastStep={currentStep === stepsConfig.length - 1}
              onNext={handleNextStep}
              onFinal={handleFinalStep}
              onboardingData={onboardingData}
              onUpdateData={handleUpdateOnboardingData}
              onFormComplete={handleClientProfileCreation}
            />
        </main>

        <SidebarEditor
          isOpen={isEditorOpen}
          onToggle={() => setIsEditorOpen(!isEditorOpen)}
          currentVideoId={currentStepConfig.videoId}
          onUpdateVideo={handleUpdateVideo}
          currentStepConfig={currentStepConfig}
          onUpdateCalendarUrl={handleUpdateCalendarUrl}
        />
      </div>
    );
  }

  const renderPortalView = () => {
    const clientViews = ['Dashboard', 'Invoices', 'Chat', 'Settings'];
    if (displayUser.role === 'client' && !clientViews.includes(activeView)) {
      setActiveView('Dashboard');
      return <Dashboard user={displayUser} clients={clients} onClientSelect={handleClientSelectFromDashboard} />;
    }

    switch (activeView) {
      case 'Dashboard': return <Dashboard user={displayUser} clients={clients} onClientSelect={handleClientSelectFromDashboard} />;
      case 'Campaigns': return user.role !== 'client' ? <CampaignsPage user={displayUser} /> : null;
      case 'Invoices': return <InvoicesPage user={displayUser} clients={clients} />;
      case 'Chat': return <ChatPage user={displayUser} clients={clients} />;
      case 'Resources':
      case 'Brain':
        return user.role !== 'client' ? <ResourcesPage user={displayUser} clients={clients} /> : null;
      case 'Clients': return user.role !== 'client' ? <ClientsPage clients={clients} setClients={setClients} preSelectedClientId={preSelectedClientId} onImpersonate={handleImpersonateClient} /> : null;
      case 'Tasks': return user.role !== 'client' ? <TasksPage user={user} clients={clients} /> : null;
      case 'Reports': return user.role !== 'client' ? <ReportsPage clients={clients} /> : null;
      case 'Settings': return <SettingsPage user={user} setUser={setUser} />;
      default: return <Dashboard user={displayUser} clients={clients} onClientSelect={handleClientSelectFromDashboard} />;
    }
  };

  let navItems;
  if (displayUser.role === 'client') {
    navItems = clientNavItems;
  } else if (displayUser.role === 'admin') {
    navItems = adminNavItems;
  } else {
    // Fallback for team_member, can be customized
    navItems = adminNavItems; 
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      {impersonatedClient && <ImpersonationBanner clientName={impersonatedClient.company.name} onExit={handleExitImpersonation} />}
      
      {/* New Horizontal Header */}
      <header className={`flex-shrink-0 bg-gray-900/80 backdrop-blur-sm z-20 h-16 flex items-center justify-between px-6 border-b border-gray-700/50 ${impersonatedClient ? 'mt-8' : ''}`}>
         <div className="flex items-center gap-6">
           <Logo />
           <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  item={item}
                  isActive={activeView === item.name}
                  onClick={() => setActiveView(item.name)}
                />
              ))}
           </nav>
         </div>
         <div className="flex items-center gap-4">
           <NotificationBell
              notifications={notifications}
              onNotificationClick={handleNotificationClick}
              onMarkAllRead={handleMarkAllAsRead}
           />
           <UserProfileDropdown
              user={displayUser}
              setActiveView={setActiveView}
              agencyUser={user}
              clients={clients}
              impersonatedClient={impersonatedClient}
              onImpersonate={handleImpersonateClient}
              onExitImpersonation={handleExitImpersonation}
            />
         </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <Suspense fallback={<LoadingSpinner />}>
          {renderPortalView()}
        </Suspense>
      </main>
    </div>
  );
};

export default App;
