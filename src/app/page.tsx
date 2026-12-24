'use client';

import { ResearchChat } from '@/components/research-chat';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import * as m from 'framer-motion/m';
import BottomBar from '@/components/bottom-bar';
import Image from 'next/image';
import { track } from '@vercel/analytics';
import {
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthModal } from '@/components/lazy-dialogs';
import { useAuthStore } from '@/lib/stores/use-auth-store';
import { Sidebar } from '@/components/sidebar';
import { SignupPrompt } from '@/components/signup-prompt';
import { EnterpriseBanner } from '@/components/enterprise/enterprise-banner';

/**
 * Reports the URL parameters after hydration. Kept apart from the page because
 * useSearchParams would otherwise leave the whole page out of the static HTML.
 */
function UrlParams({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    onChange(new URLSearchParams(params.toString()));
  }, [params, onChange]);
  return null;
}

const NO_PARAMS = new URLSearchParams();

function HomeContent({
  searchParams,
  openedOnRun,
}: {
  searchParams: URLSearchParams;
  /** The page was opened from a ?research link. */
  openedOnRun: boolean;
}) {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const router = useRouter();
  const [hasMessages, setHasMessages] = useState(false);
  const [isHoveringTitle, setIsHoveringTitle] = useState(false);
  const [autoTiltTriggered, setAutoTiltTriggered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // An active DeepResearch run (?research=<id>) takes over the main area; hide
  // the hero while it's showing.
  const researchId = searchParams.get('research');
  const researchActive = !!researchId;

  // The boot script hides the hero for ?research links until the run can render.
  useEffect(() => {
    if (searchParams !== NO_PARAMS) {
      document.documentElement.classList.remove('boot-research');
    }
  }, [searchParams]);

  // Get chatId from URL params
  const chatIdParam = searchParams.get('chatId');
  const [currentSessionId, setCurrentSessionId] = useState<string | undefined>(chatIdParam || undefined);
  const [chatKey, setChatKey] = useState(0); // Force remount key
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [messageCount, setMessageCount] = useState(0);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);

  const handleMessagesChange = useCallback((hasMessages: boolean) => {
    setHasMessages(hasMessages);

    // Track message count for non-logged-in users
    if (!user && hasMessages) {
      const newCount = messageCount + 1;
      setMessageCount(newCount);

      // Show signup prompt after 3 messages
      if (newCount === 3) {
        setTimeout(() => {
          setShowSignupPrompt(true);
        }, 2000); // Show after 2 seconds
      }
    }
  }, [user, messageCount]);


  // Sync currentSessionId with URL param on mount and URL changes
  useEffect(() => {
    const chatIdFromUrl = searchParams.get('chatId');
    // Always sync from URL to state (URL is source of truth)
    setCurrentSessionId(chatIdFromUrl || undefined);
  }, [searchParams]); // Only watch searchParams, not currentSessionId to avoid loops

  // Handle URL messages from auth callbacks
  useEffect(() => {
    const message = searchParams.get('message');
    const error = searchParams.get('error');

    if (message === 'email_updated') {
      setNotification({ type: 'success', message: 'Email address successfully updated!' });
      router.replace('/'); // Remove URL params
    } else if (message === 'email_link_expired') {
      setNotification({ type: 'error', message: 'Email confirmation link has expired. Please request a new email change.' });
      router.replace('/'); // Remove URL params
    } else if (error === 'auth_failed') {
      setNotification({ type: 'error', message: 'Authentication failed. Please try again.' });
      router.replace('/'); // Remove URL params
    }

    // Handle checkout success
    const checkoutSuccess = searchParams.get('checkout');
    const checkoutPlan = searchParams.get('plan');
    const customerSessionToken = searchParams.get('customer_session_token');

    if (checkoutSuccess === 'success' && checkoutPlan && customerSessionToken && user) {
      
      // Call our checkout success API
      const processCheckout = async () => {
        try {
          const { createClient } = await import('@/utils/supabase/client');
          const supabase = createClient();
          const { data: { session } } = await supabase.auth.getSession();
          
          const response = await fetch('/api/checkout/success', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session?.access_token}`
            },
            body: JSON.stringify({
              customerSessionToken,
              plan: checkoutPlan
            })
          });

          const result = await response.json();

          if (response.ok) {
            setNotification({ 
              type: 'success', 
              message: `Successfully upgraded to ${checkoutPlan} plan! You can now use the service.` 
            });
            // Refresh auth state to update subscription tier
            window.location.reload();
          } else {
            setNotification({ 
              type: 'error', 
              message: `Failed to complete upgrade: ${result.error || 'Unknown error'}` 
            });
          }
        } catch (error) {
          setNotification({ 
            type: 'error', 
            message: 'Failed to process checkout. Please contact support.' 
          });
        }
      };

      processCheckout();
      router.replace('/'); // Remove checkout params from URL
    }

    // Auto-hide notifications after 5 seconds
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, router, notification, user]);

  // Detect mobile device for touch interactions
  useEffect(() => {
    const checkMobile = () => {
      const isMobileDevice = window.innerWidth <= 768 || 
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      setIsMobile(isMobileDevice);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Handle title click on mobile
  const handleTitleClick = useCallback(() => {
    if (isMobile) {
      track('Title Click', {
        trigger: 'mobile_touch'
      });
      setIsHoveringTitle(true);
      // Keep it tilted for 3 seconds then close
      setTimeout(() => {
        setIsHoveringTitle(false);
      }, 3000);
    }
  }, [isMobile]);

  
  // Auto-trigger tilt animation after 2 seconds
  useEffect(() => {
    if (!hasMessages && !autoTiltTriggered) {
      const timer = setTimeout(() => {
        track('Title Hover', {
          trigger: 'auto_tilt'
        });
        setIsHoveringTitle(true);
        setAutoTiltTriggered(true);
        
        // Keep it tilted for 2 seconds then close
        setTimeout(() => {
          setIsHoveringTitle(false);
        }, 2000);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [hasMessages, autoTiltTriggered]);

  const updateUrlWithSession = useCallback((sessionId: string | null) => {
    const url = new URL(window.location.href);
    if (sessionId) {
      url.searchParams.set('chatId', sessionId);
    } else {
      url.searchParams.delete('chatId');
      url.searchParams.delete('q'); // Also clear query parameter for clean new chat
      url.searchParams.delete('research'); // Clear any active DeepResearch run
    }
    // Use replace to avoid creating browser history entries
    window.history.replaceState(null, '', url.toString());
  }, []);

  const handleSessionSelect = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId);
    updateUrlWithSession(sessionId);
  }, [updateUrlWithSession]);

  const handleNewChat = useCallback(() => {
    // Increment key to force ChatInterface remount
    setChatKey(prev => prev + 1);

    // Clear the local state
    setCurrentSessionId(undefined);

    // Update URL (which will trigger useEffect to sync state)
    updateUrlWithSession(null);
  }, [updateUrlWithSession]);

  const handleSessionCreated = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId);
    updateUrlWithSession(sessionId);
    queryClient.invalidateQueries({ queryKey: ['sessions'] });
  }, [queryClient, updateUrlWithSession]);

  return (
    <div className='min-h-screen bg-background flex overflow-x-hidden'>
      {/* Subtle skyline backdrop, anchored to the bottom of the viewport. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[58vh] select-none">
        <Image
          src="/assets/hero/hero-illustration-a.png"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-bottom opacity-[0.12] dark:opacity-[0.10] dark:invert dark:hue-rotate-180"
        />
        {/* Fade the top edge into the page so there is no hard seam. */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-background" />
      </div>

      {/* Enterprise Banner */}
      <EnterpriseBanner />

      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
          <m.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
              notification.type === 'success'
                ? 'bg-positive/10 text-positive border border-positive/20'
                : 'bg-destructive/10 text-destructive border border-destructive/20'
            }`}>
              {notification.type === 'success' ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              {notification.message}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <Sidebar
        currentSessionId={currentSessionId}
        onSessionSelect={handleSessionSelect}
        onNewChat={handleNewChat}
        hasMessages={hasMessages}
      />

      {/* Main Content Area */}
      <div className={`main-content-shell relative z-10 flex-1 min-w-0 flex flex-col pt-14 md:pt-0 ${
        !hasMessages && !researchActive ? 'justify-center' : ''
      }`}>
        {/* Header - Animate out when a research run is active. The key drops the
            hidden static hero at once when the page opened on a run. */}
        <AnimatePresence key={openedOnRun ? 'run' : 'home'} mode="wait" initial={false}>
            {!hasMessages && !researchActive && (
              <m.div
                className="text-center pt-0 md:pt-2 pb-3 md:pb-5 px-4 md:px-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
              <m.div
                className="relative mb-8 inline-block"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6, ease: "easeOut" }}
                onHoverStart={() => {
                  if (!isMobile) {
                    track('Title Hover', {
                      trigger: 'user_hover'
                    });
                    setIsHoveringTitle(true);
                  }
                }}
                onHoverEnd={() => {
                  if (!isMobile) {
                    setIsHoveringTitle(false);
                  }
                }}
                onClick={handleTitleClick}
              >
                <m.h1 
                  className={`text-3xl sm:text-5xl font-light text-foreground tracking-tight relative z-10 ${
                    isMobile ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  style={{ transformOrigin: '15% 100%' }}
                  animate={{ 
                    rotateZ: isHoveringTitle ? -8 : 0,
                  }}
                  transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                >
                  Finance
                </m.h1>
                
                {/* "By Valyu" that slides out from under */}
                <m.div
                  className="absolute -bottom-5 left-0 right-0 flex items-center justify-center gap-1"
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: isHoveringTitle ? 1 : 0,
                    y: isHoveringTitle ? 0 : -10,
                  }}
                  transition={{ 
                    opacity: { delay: isHoveringTitle ? 0.15 : 0, duration: 0.2 },
                    y: { delay: isHoveringTitle ? 0.1 : 0, duration: 0.3, ease: [0.23, 1, 0.32, 1] }
                  }}
                >
                  <span className="text-sm text-muted-foreground font-light">By</span>
                  <Image
                    src="/valyu.svg"
                    alt="Valyu"
                    width={60}
                    height={60}
                    className="h-4 opacity-80 dark:invert"
                  />
                </m.div>
                
                {/* Mobile tap hint */}
                {isMobile && !isHoveringTitle && !hasMessages && (
                  <m.div
                    className="absolute -bottom-8 left-0 right-0 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 3, duration: 0.5 }}
                  >
                    <span className="text-xs text-muted-foreground">
                      Tap to reveal
                    </span>
                  </m.div>
                )}

                {/* Hover area extender */}
                <div className="absolute inset-0 -bottom-10" />
              </m.div>
              <m.p 
                className="text-muted-foreground text-xs sm:text-sm max-w-xs sm:max-w-md mx-auto px-4 sm:px-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
              >
                Real-time financial research with deep, cited analysis
              </m.p>
            </m.div>
          )}
        </AnimatePresence>
        
        {/* DeepResearch runner (replaces the old chat) */}
        <div
          className={`px-0 md:px-4 overflow-x-hidden ${
            !hasMessages && !researchActive ? 'pb-4 md:pb-6' : 'flex-1 pb-16'
          }`}
        >
          <ResearchChat researchId={researchId} />
        </div>

        <BottomBar />
      </div>
      
      {/* Auth Modal */}
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {/* Signup Prompt for non-logged-in users */}
      {!user && (
        <SignupPrompt
          open={showSignupPrompt}
          onClose={() => setShowSignupPrompt(false)}
          onSignUp={() => {
            setShowSignupPrompt(false);
            setShowAuthModal(true);
          }}
          messageCount={messageCount}
        />
      )}
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState({ params: NO_PARAMS, openedOnRun: false });
  const handleParams = useCallback((params: URLSearchParams) => {
    setUrl((prev) => ({
      params,
      openedOnRun: prev.params === NO_PARAMS ? params.has('research') : prev.openedOnRun,
    }));
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <UrlParams onChange={handleParams} />
      </Suspense>
      <HomeContent searchParams={url.params} openedOnRun={url.openedOnRun} />
    </>
  );
}
