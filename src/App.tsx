import React, { useEffect, useRef, useState } from 'react';
import { Globe, Mail, Phone, Sparkles, Terminal, Cpu, Code, Coffee, Layers, ExternalLink, X, Send, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import profilePic from './assets/profile.png';
import emotionUiImg from './assets/emotion_ui.png';
import faceDetectImg from './assets/face_emotion_detection.png';
import faceNodesImg from './assets/face_nodes.png';
import {
  getProfile,
  getServices,
  getProjects,
  type ProfileData,
  type ServiceData,
  type ProjectData,
} from './sanity';

// --- INLINE SVGS FOR BRAND ICONS (Lucide v1.x fallback) ---
const Instagram: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const Twitter: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const Github: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const Linkedin: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

// --- REUSABLE COMPONENTS ---

// 1. ContactButton Component - Opens mailto
const ContactButton: React.FC<{ email?: string }> = ({ email = 'dakshchoudhary160@gmail.com' }) => (
  <a
    href={`mailto:${email}`}
    style={{
      background: 'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
      boxShadow: '0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
      outline: '2px solid white',
      outlineOffset: '-3px',
    }}
    className="rounded-full text-white font-medium uppercase tracking-widest px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200 inline-block text-center"
  >
    Contact Me
  </a>
);

// 2. FadeIn Component using motion.create()
interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  as?: string;
  className?: string;
}

const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  as = 'div',
  className = '',
}) => {
  const MotionComponent = motion.create(as as any);

  return (
    <MotionComponent
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{
        delay,
        duration,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className={className}
    >
      {children}
    </MotionComponent>
  );
};

// 4. Magnet Component (mouse-following magnetic hover effect)
interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  className?: string;
}

const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 150,
  strength = 3,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('translate3d(0px, 0px, 0px)');
  const [transition, setTransition] = useState('');

  const handleMouseMove = (e: MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;

    const isWithinBounds =
      e.clientX >= rect.left - padding &&
      e.clientX <= rect.right + padding &&
      e.clientY >= rect.top - padding &&
      e.clientY <= rect.bottom + padding;

    if (isWithinBounds) {
      const x = distanceX / strength;
      const y = distanceY / strength;
      setTransform(`translate3d(${x}px, ${y}px, 0px)`);
      setTransition(activeTransition);
    } else {
      setTransform('translate3d(0px, 0px, 0px)');
      setTransition(inactiveTransition);
    }
  };

  const handleMouseLeave = () => {
    setTransform('translate3d(0px, 0px, 0px)');
    setTransition(inactiveTransition);
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      handleMouseMove(e);
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, [padding, strength, activeTransition, inactiveTransition]);

  return (
    <div
      ref={containerRef}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition,
        willChange: 'transform',
      }}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
};

// 5. AnimatedText Component (Character-by-character scroll reveal)
const Character: React.FC<{
  progress: any;
  range: [number, number];
  children: string;
}> = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative inline-block whitespace-pre">
      <span className="opacity-20">{children}</span>
      <motion.span style={{ opacity }} className="absolute inset-0">
        {children}
      </motion.span>
    </span>
  );
};

const AnimatedText: React.FC<{ text: string }> = ({ text }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  });

  const words = text.split(' ');

  return (
    <p
      ref={ref}
      className="text-[#D7E2EA] font-medium text-center leading-relaxed max-w-[560px] text-[clamp(1rem,2vw,1.35rem)]"
    >
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block whitespace-nowrap">
          {word.split('').map((char, cIdx) => {
            const charIdx = words.slice(0, wIdx).join('').length + cIdx;
            const totalChars = words.join('').length;
            const start = charIdx / totalChars;
            const end = (charIdx + 1) / totalChars;
            return (
              <Character key={cIdx} progress={scrollYProgress} range={[start, end]}>
                {char}
              </Character>
            );
          })}
          {/* Add space between words */}
          {wIdx < words.length - 1 && (
            <Character
              progress={scrollYProgress}
              range={[
                (words.slice(0, wIdx + 1).join('').length) / words.join('').length,
                (words.slice(0, wIdx + 1).join('').length + 1) / words.join('').length,
              ]}
            >
              {' '}
            </Character>
          )}
        </span>
      ))}
    </p>
  );
};

// --- CINEMATIC HERO SECTION (PAGE 1) ---
const CinematicHero: React.FC<{ profile: ProfileData }> = ({ profile }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const fadingOutRef = useRef<boolean>(false);

  const startFade = (targetOpacity: number, duration: number) => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    const video = videoRef.current;
    if (!video) return;
    const initialOpacity = parseFloat(video.style.opacity || '0');
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const newOpacity = initialOpacity + (targetOpacity - initialOpacity) * progress;
      video.style.opacity = newOpacity.toString();

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        animationFrameRef.current = null;
      }
    };
    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const remainingTime = video.duration - video.currentTime;
    if (remainingTime <= 0.55 && !fadingOutRef.current) {
      fadingOutRef.current = true;
      startFade(0, 500);
    }
  };

  const handleEnded = () => {
    const video = videoRef.current;
    if (!video) return;

    fadingOutRef.current = true;
    video.pause();
    video.style.opacity = '0';

    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth',
    });
  };

  const handlePlay = () => {
    if (!fadingOutRef.current) {
      startFade(1, 500);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.style.opacity = '0';
      video.play()
        .then(() => startFade(1, 500))
        .catch((err) => {
          console.log('Autoplay waiting/blocked:', err);
          video.style.opacity = '1'; // Ensure it's not a black screen if autoplay fails
        });
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const heroTitle = profile.heroTitle?.trim() && profile.heroTitle !== 'Built for the curious' ? profile.heroTitle : '';

  return (
    <div className="relative min-h-screen bg-black overflow-hidden flex flex-col justify-between select-none">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover translate-y-[17%] pointer-events-none contrast-[1.15] saturate-[1.2] brightness-[1.05]"
        src="/new_video.mp4"
        autoPlay
        muted
        playsInline
        loop={false}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onPlay={handlePlay}
      />
      <nav className="relative z-20 px-6 py-6 w-full">
        <div className="liquid-glass rounded-full px-6 py-3 flex items-center justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-white font-semibold text-lg">
              <Globe className="w-6 h-6 text-white" />
              <span>{profile.name}</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              {['About'].map((link) => (
                <a
                  key={link}
                  href={`#daksh-${link.toLowerCase()}`}
                  className="text-white/80 hover:text-white transition-colors text-sm font-medium"
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-white/80 transition-colors text-sm font-medium"
            >
              GitHub
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass rounded-full px-6 py-2 text-white text-sm font-medium hover:bg-white/5 transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </nav>
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center -translate-y-[20%]">
        <div className="relative group mb-6">
          <div className="absolute inset-0 rounded-full bg-white/10 blur-md group-hover:bg-white/20 transition-all duration-300 pointer-events-none" />
          <img
            src={profile.profilePicture || profilePic}
            alt="User Profile"
            className="relative w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border border-white/20 shadow-2xl transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        {heroTitle && (
          <h1
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-5xl md:text-6xl lg:text-7xl text-white mb-8 tracking-tight whitespace-nowrap"
          >
            {heroTitle}
          </h1>
        )}

      </main>
      <footer className="relative z-10 flex justify-center gap-4 pb-12 w-full">
        {[
          { Icon: Github, label: 'GitHub', href: profile.githubUrl },
          { Icon: Linkedin, label: 'LinkedIn', href: profile.linkedinUrl },
          { Icon: Instagram, label: 'Instagram', href: profile.instagramUrl },
          { Icon: Globe, label: 'Website', href: '#website' },
        ].map(({ Icon, label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center"
          >
            <Icon className="w-5.5 h-5.5 text-white" />
          </a>
        ))}
      </footer>
    </div>
  );
};

// --- DAKSH'S HERO SECTION ---
const DakshHero: React.FC<{ profile: ProfileData }> = ({ profile }) => {
  return (
    <section className="relative min-h-screen bg-[#0C0C0C] flex flex-col justify-between overflow-hidden group">
      {/* Navbar */}
      <FadeIn delay={0} y={-20} className="w-full">
        <nav className="flex items-center justify-between px-6 md:px-10 pt-6 md:pt-8 w-full z-30 relative">
          <span className="text-[#D7E2EA] font-semibold text-lg tracking-wider">{profile.name.toUpperCase()}</span>
          <div className="flex items-center gap-4 sm:gap-6 md:gap-10">
            {['About', 'Services', 'Skills', 'Credentials', 'Projects', 'Contact'].map((link) => (
              <a
                key={link}
                href={`#daksh-${link.toLowerCase()}`}
                className="text-[#D7E2EA] text-xs sm:text-sm md:text-lg lg:text-[1.4rem] font-medium uppercase tracking-wider hover:opacity-70 transition-opacity duration-200"
              >
                {link}
              </a>
            ))}
          </div>
        </nav>
      </FadeIn>

      {/* Main Content (Heading + Portrait) */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 md:px-10 w-full z-10 relative mt-8 sm:mt-12">
        <div className="overflow-hidden w-full flex justify-center mb-6 sm:mb-10">
          <FadeIn delay={0.15} y={40}>
            <h1 className="hero-heading font-black uppercase tracking-tight leading-none text-center select-none text-[12vw] sm:text-[10vw] md:text-[9vw] lg:text-[10vw] w-full break-words">
              Hi, i&apos;m {profile.name.toLowerCase()}
            </h1>
          </FadeIn>
        </div>
        
        <FadeIn delay={0.6} y={30} className="z-20 w-[200px] sm:w-[260px] md:w-[320px] lg:w-[360px]">
          <Magnet padding={100} strength={3}>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
              whileHover={{ scale: 1.05 }}
              src={profile.profilePicture || profilePic}
              alt={`${profile.name} Portrait`}
              className="w-full rounded-2xl border-4 border-[#D7E2EA]/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] object-cover pointer-events-auto select-none cursor-pointer transition-transform duration-300"
            />
          </Magnet>
        </FadeIn>
      </div>

      {/* Bottom Bar */}
      <div className="w-full px-6 md:px-10 pb-7 sm:pb-8 md:pb-10 pt-10 flex flex-col sm:flex-row items-center sm:items-end justify-between z-30 relative gap-6 sm:gap-0">
        <FadeIn delay={0.35} y={20}>
          <p className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug text-center sm:text-left text-[clamp(0.75rem,1.4vw,1.5rem)] max-w-[280px] sm:max-w-[220px] md:max-w-[320px]">
            {profile.heroDescription}
          </p>
        </FadeIn>
        <FadeIn delay={0.5} y={20}>
          <ContactButton email={profile.email} />
        </FadeIn>
      </div>
    </section>
  );
};

// 2. FeaturedVideoSection Component (Showcasing python.mp4 full width below Contact Me button)
const FeaturedVideoSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto-play with sound when scrolled into view, pause when scrolled away
  useEffect(() => {
    const target = containerRef.current;
    if (!target) return;

    const playVideo = () => {
      const video = videoRef.current;
      if (!video) return;

      video.muted = false;
      video.play().catch(() => {
        // Fallback to muted autoplay if browser blocks unmuted play prior to user interaction
        video.muted = true;
        video.play().catch(() => {});
      });
    };

    // Unmute on user interaction anywhere on page if autoplay policy initially blocked sound
    const handleUserInteraction = () => {
      const video = videoRef.current;
      if (video && !video.paused) {
        video.muted = false;
      }
    };

    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = videoRef.current;
          if (!video) return;
          if (entry.isIntersecting) {
            playVideo();
          } else {
            video.pause();
          }
        });
      },
      {
        threshold: 0.2, // 20% visible
      }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
    };
  }, []);

  return (
    <section ref={containerRef} className="w-full bg-[#0C0C0C] pt-6 sm:pt-10 md:pt-14 pb-14 sm:pb-20 md:pb-24 px-0 relative z-10 overflow-hidden flex flex-col items-center">
      <div className="w-full">
        <FadeIn delay={0.2} y={20} className="w-full">
          <div
            className="w-full relative overflow-hidden featured-video-wrap"
            style={{ borderRadius: '18px', boxShadow: '0 0 60px rgba(182,0,168,0.22)', background: '#000' }}
          >
            <video
              ref={videoRef}
              src="/python_4k.mp4"
              className="w-full h-auto aspect-video object-cover block pointer-events-none select-none"
              autoPlay
              loop
              playsInline
              style={{ borderRadius: '18px' }}
            />

            {/* Top fade — softly dissolves the top edge of the video box into the page background */}
            <div
              className="absolute top-0 left-0 w-full z-20 pointer-events-none"
              style={{
                height: '110px',
                background: 'linear-gradient(to bottom, #0C0C0C 0%, rgba(12,12,12,0.7) 45%, rgba(12,12,12,0) 100%)',
              }}
            />
            {/* Bottom fade — softly dissolves the bottom edge of the video box into the page background */}
            <div
              className="absolute bottom-0 left-0 w-full z-20 pointer-events-none"
              style={{
                height: '110px',
                background: 'linear-gradient(to top, #0C0C0C 0%, rgba(12,12,12,0.7) 45%, rgba(12,12,12,0) 100%)',
              }}
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

// 3. AboutSection Component
const AboutSection: React.FC<{ profile: ProfileData }> = ({ profile }) => {
  return (
    <section
      id="daksh-about"
      className="relative min-h-screen bg-[#0C0C0C] flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-20 z-10 overflow-hidden"
    >
      {/* Decorative 3D Images */}
      <FadeIn delay={0.1} x={-80} y={0} duration={0.9} className="absolute top-[4%] left-[1%] sm:left-[2%] md:left-[4%] pointer-events-none select-none">
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png"
          alt="Moon Icon"
          className="w-[120px] sm:w-[160px] md:w-[210px] object-contain"
        />
      </FadeIn>
      <FadeIn delay={0.25} x={-80} y={0} duration={0.9} className="absolute bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] pointer-events-none select-none">
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png"
          alt="3D Object"
          className="w-[100px] sm:w-[140px] md:w-[180px] object-contain"
        />
      </FadeIn>
      <FadeIn delay={0.15} x={80} y={0} duration={0.9} className="absolute top-[4%] right-[1%] sm:right-[2%] md:right-[4%] pointer-events-none select-none">
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png"
          alt="Lego Icon"
          className="w-[120px] sm:w-[160px] md:w-[210px] object-contain"
        />
      </FadeIn>
      <FadeIn delay={0.3} x={80} y={0} duration={0.9} className="absolute bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] pointer-events-none select-none">
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png"
          alt="3D Group"
          className="w-[130px] sm:w-[170px] md:w-[220px] object-contain"
        />
      </FadeIn>

      <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16 z-10 w-full">
        <FadeIn delay={0} y={40}>
          <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(3rem,12vw,160px)]">
            About me
          </h2>
        </FadeIn>
        <div className="flex flex-col items-center gap-16 sm:gap-20 md:gap-24 w-full">
          <AnimatedText text={profile.aboutText} />
          <FadeIn delay={0.2} y={20}>
            <ContactButton email={profile.email} />
          </FadeIn>
        </div>
      </div>
    </section>
  );
};

// 4. ServicesSection Component (Personalized for Daksh)
const ServicesSection: React.FC<{ services: ServiceData[] }> = ({ services }) => {
  return (
    <section id="daksh-services" className="bg-white rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] relative z-20 px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32">
      <div className="max-w-5xl mx-auto flex flex-col items-center">
        <FadeIn delay={0}>
          <h2 className="text-[#0C0C0C] font-black uppercase text-center text-[clamp(3rem,12vw,160px)] mb-16 sm:mb-20 md:mb-28">
            Services
          </h2>
        </FadeIn>
        <div className="w-full border-t border-[#0C0C0C]/15">
          {services.map((svc, i) => (
            <FadeIn key={svc.num + '-' + i} delay={i * 0.1} y={30} className="w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-8 sm:py-10 md:py-12 border-b border-[#0C0C0C]/15 gap-4 sm:gap-10">
                <span className="font-black text-[#0C0C0C] text-[clamp(3rem,10vw,140px)] leading-none select-none">
                  {svc.num}
                </span>
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="font-medium uppercase text-[#0C0C0C] text-[clamp(1rem,2.2vw,2.1rem)]">
                    {svc.name}
                  </h3>
                  <p className="font-light leading-relaxed text-[#0C0C0C] opacity-60 max-w-2xl text-[clamp(0.85rem,1.6vw,1.25rem)]">
                    {svc.desc}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};

// 4.5 SkillsSection Component (Personalized for Daksh)
interface SkillData {
  name: string;
  category: string;
  desc: string;
  badge: string;
  icon: React.ComponentType<any>;
  color: string;
  glowColor: string;
}

const skillsList: SkillData[] = [
  {
    name: "AI-Assisted Engineering",
    category: "Vibe Coding & Prompts",
    badge: "AI-Powered",
    desc: "Leveraging advanced language models to accelerate project prototyping, code generation, and iterative problem-solving. Maximizing development velocity through agentic workflows.",
    icon: Sparkles,
    color: "from-purple-500 via-pink-500 to-red-500",
    glowColor: "rgba(236, 72, 153, 0.15)",
  },
  {
    name: "Python",
    category: "Languages",
    badge: "Core Development",
    desc: "Writing clean, efficient scripts for automation, data processing, and backend logic. Experienced in rapid API integrations and developing utility tools.",
    icon: Terminal,
    color: "from-blue-500 to-cyan-500",
    glowColor: "rgba(6, 182, 212, 0.15)",
  },
  {
    name: "C Language",
    category: "Languages",
    badge: "Systems & Fundamentals",
    desc: "Understanding computer architecture, hardware-software interaction, memory management, and pointers. Solid foundation in code execution efficiency.",
    icon: Cpu,
    color: "from-indigo-500 to-purple-600",
    glowColor: "rgba(99, 102, 241, 0.15)",
  },
  {
    name: "C++",
    category: "Languages",
    badge: "Systems & OOP",
    desc: "Implementing object-oriented design and modular components. Utilizing C++ structure for performance-driven system concepts.",
    icon: Code,
    color: "from-blue-600 to-indigo-600",
    glowColor: "rgba(79, 70, 229, 0.15)",
  },
  {
    name: "Java",
    category: "Languages",
    badge: "Object-Oriented (Foundational)",
    desc: "A solid grasp of class structures, inheritance, polymorphism, and Java fundamentals. Building multi-platform software prototypes.",
    icon: Coffee,
    color: "from-orange-500 to-red-500",
    glowColor: "rgba(249, 115, 22, 0.15)",
  },
  {
    name: "HTML",
    category: "Web Frontend",
    badge: "Semantic Markup (Foundational)",
    desc: "Designing the foundation of web pages with structured, accessible HTML tags. Ensuring search-engine-optimized and responsive layout outlines.",
    icon: Layers,
    color: "from-amber-500 to-orange-500",
    glowColor: "rgba(245, 158, 11, 0.15)",
  },
];

const SkillsSection: React.FC = () => {
  return (
    <section
      id="daksh-skills"
      className="bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 z-20 relative px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <div className="max-w-5xl mx-auto flex flex-col items-center">
        <FadeIn delay={0}>
          <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-center text-[clamp(3rem,12vw,160px)] mb-6">
            Skills
          </h2>
        </FadeIn>
        
        <FadeIn delay={0.1}>
          <p className="text-[#D7E2EA]/50 text-center font-light uppercase tracking-widest text-[clamp(0.7rem,1.5vw,1rem)] mb-16 max-w-lg mx-auto leading-relaxed">
            Translating core programming logic and modern AI workflows into high-performance software
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full mt-4">
          {skillsList.map((skill, i) => (
            <FadeIn key={skill.name + '-' + i} delay={i * 0.1} y={35} className="h-full">
              <motion.div
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="relative group rounded-3xl p-6 md:p-8 bg-[#141414] border border-[#D7E2EA]/10 overflow-hidden flex flex-col justify-between h-full hover:border-[#D7E2EA]/20 transition-colors duration-300"
                style={{
                  boxShadow: '0 10px 30px -15px rgba(0, 0, 0, 0.7)'
                }}
              >
                {/* Background glow effect on hover */}
                <div 
                  className="absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl pointer-events-none"
                  style={{
                    background: `radial-gradient(400px circle at center, ${skill.glowColor}, transparent 70%)`
                  }}
                />
                
                <div className="relative z-10">
                  {/* Header with Icon and Badge */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${skill.color} text-white shadow-lg`}>
                      <skill.icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-semibold tracking-wider text-[#D7E2EA]/40 uppercase bg-white/5 px-3 py-1 rounded-full border border-white/5">
                      {skill.badge}
                    </span>
                  </div>

                  {/* Skill Details */}
                  <span className="text-[#D7E2EA]/40 text-xs uppercase tracking-widest block mb-1">
                    {skill.category}
                  </span>
                  <h3 className="text-[#D7E2EA] font-bold text-xl sm:text-2xl mb-3 tracking-wide group-hover:text-white transition-colors duration-300">
                    {skill.name}
                  </h3>
                  <p className="text-[#D7E2EA]/60 font-light leading-relaxed text-sm sm:text-base">
                    {skill.desc}
                  </p>
                </div>

                {/* Accent Footer Bar */}
                <div className={`h-1.5 w-0 group-hover:w-full bg-gradient-to-r ${skill.color} absolute bottom-0 left-0 transition-all duration-300 rounded-b-3xl`} />
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};

// --- DAKSH'S CONTACT & FOOTER SECTION ---
const ContactFooterSection: React.FC<{ profile: ProfileData }> = ({ profile }) => {
  return (
    <section
      id="daksh-contact"
      className="bg-[#0C0C0C] relative z-20 px-6 py-20 border-t border-[#D7E2EA]/10"
    >
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-12">
        <FadeIn delay={0} y={30}>
          <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(2.5rem,10vw,120px)]">
            Get In Touch
          </h2>
        </FadeIn>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl text-left">
          <FadeIn delay={0.15} y={20}>
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-4 p-6 rounded-3xl border border-[#D7E2EA]/10 hover:border-[#D7E2EA]/30 hover:bg-white/5 transition-all duration-300"
            >
              <div className="bg-[#D7E2EA]/10 p-4 rounded-2xl text-[#D7E2EA]">
                <Mail className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[#D7E2EA]/40 text-xs uppercase tracking-wider">Email</span>
                <span className="text-[#D7E2EA] font-semibold text-sm sm:text-base break-all">
                  {profile.email}
                </span>
              </div>
            </a>
          </FadeIn>

          <FadeIn delay={0.25} y={20}>
            <a
              href={`tel:${profile.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-4 p-6 rounded-3xl border border-[#D7E2EA]/10 hover:border-[#D7E2EA]/30 hover:bg-white/5 transition-all duration-300"
            >
              <div className="bg-[#D7E2EA]/10 p-4 rounded-2xl text-[#D7E2EA]">
                <Phone className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[#D7E2EA]/40 text-xs uppercase tracking-wider">Phone</span>
                <span className="text-[#D7E2EA] font-semibold text-sm sm:text-base">
                  {profile.phone}
                </span>
              </div>
            </a>
          </FadeIn>
        </div>

        {/* Social Profile links */}
        <div className="flex items-center gap-4 mt-4">
          {[
            { Icon: Github, label: 'GitHub', href: profile.githubUrl },
            { Icon: Linkedin, label: 'LinkedIn', href: profile.linkedinUrl },
            { Icon: Instagram, label: 'Instagram', href: profile.instagramUrl },
            { Icon: Twitter, label: 'Twitter', href: profile.twitterUrl || '#twitter' },
          ].map(({ Icon, label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="liquid-glass rounded-full p-4 text-[#D7E2EA] hover:text-white hover:bg-white/5 transition-all flex items-center justify-center shadow-lg"
            >
              <Icon className="w-5.5 h-5.5" />
            </a>
          ))}
        </div>

        {/* Copyright */}
        <FadeIn delay={0.35} y={10}>
          <span className="text-[#D7E2EA]/30 text-xs tracking-widest uppercase">
            © {new Date().getFullYear()} {profile.name.toUpperCase()}. ALL RIGHTS RESERVED.
          </span>
        </FadeIn>
      </div>
    </section>
  );
};

// --- DEFAULT FALLBACK DATA ---
const defaultProfile: ProfileData = {
  name: 'Daksh',
  heroTitle: '',
  heroDescription: 'a developer & content creator driven by crafting modern web solutions and passionate about AI',
  aboutText: "With more than five years of experience in development and content creation, i focus on web applications, AI integration, and sharing coding tutorials. I truly enjoy building systems that leverage artificial intelligence to solve real-world problems. Let's create something incredible together!",
  email: 'dakshchoudhary160@gmail.com',
  phone: '+91 80823 27782',
  profilePicture: profilePic,
  githubUrl: 'https://github.com/sonu1612-coder',
  linkedinUrl: 'https://www.linkedin.com/in/daksh-choudhary-a56a6b320/',
  instagramUrl: 'https://www.instagram.com/daksh.331/',
  twitterUrl: '#twitter',
};

const defaultServices: ServiceData[] = [
  {
    num: '01',
    name: 'Web Development',
    desc: 'Building responsive, modern, and high-performance web applications using React, TypeScript, and Tailwind CSS.',
  },
  {
    num: '02',
    name: 'AI Integration',
    desc: 'Leveraging large language models and AI APIs to build intelligent agents, chatbots, and automation workflows.',
  },
  {
    num: '03',
    name: 'Content Creation',
    desc: 'Producing programming tutorials, technical articles, and developer education content to share knowledge with the community.',
  },
  {
    num: '04',
    name: 'UI/UX Design',
    desc: 'Designing intuitive and clean user interfaces that ensure smooth and accessible user experiences.',
  },
  {
    num: '05',
    name: 'Open Source',
    desc: 'Contributing to developer tooling, libraries, and collaborating with global creators on GitHub.',
  },
];

// --- CREDENTIALS SECTION (Certificates, Internship, Experience) ---

interface CredentialItem {
  type: 'image' | 'pdf';
  tag: string;           // e.g. "Course Certificate"
  tagColor: string;      // Tailwind gradient classes
  title: string;
  issuer: string;
  date: string;
  src: string;           // image src or pdf href
  description: string;
}

const credentials: CredentialItem[] = [
  {
    type: 'pdf',
    tag: 'Internship',
    tagColor: 'from-violet-500 to-purple-600',
    title: 'Internship Certificate',
    issuer: 'Organisation — Industry Experience',
    date: '2025–2026',
    src: '/cert_internship_daksh.pdf',
    description: 'Awarded upon successful completion of a professional internship, demonstrating real-world application of development skills.',
  },
  {
    type: 'pdf',
    tag: 'IBM • ML Course',
    tagColor: 'from-blue-500 to-cyan-500',
    title: 'IBM SkillsBuild — ML Project-Based Learning',
    issuer: 'IBM SkillsBuild',
    date: '2025',
    src: '/cert_ibm_skillsbuild_ml.pdf',
    description: 'Completed IBM\'s Machine Learning PBL curriculum covering supervised learning, model evaluation, and hands-on project work.',
  },
  {
    type: 'pdf',
    tag: 'Experience Letter',
    tagColor: 'from-emerald-500 to-teal-500',
    title: 'Professional Experience Letter',
    issuer: 'Issuing Organisation',
    date: '2025–2026',
    src: '/experience_letter_daksh.pdf',
    description: 'Official letter attesting to professional experience, responsibilities, and contributions during employment.',
  },
  {
    type: 'image',
    tag: 'Bootcamp',
    tagColor: 'from-amber-500 to-orange-500',
    title: 'Web Scraping & Sentiment Analysis Bootcamp',
    issuer: 'Lokmanya Tilak College of Engineering — Coding Club CSE-AIML',
    date: 'Feb 9–13, 2026',
    src: '/cert_ltce_webscraping.jpg',
    description: 'Successfully completed an intensive 5-day bootcamp on Web Scraping and Sentiment Analysis, organised by the CSE-AIML Coding Club.',
  },
  {
    type: 'image',
    tag: 'AI Workshop',
    tagColor: 'from-pink-500 to-rose-500',
    title: 'AI for Students: Build Your Own Generative AI Model',
    issuer: 'NxtWave™ — by AI Expert Mr. Abhinav Devaguptapu',
    date: 'Feb 10, 2025',
    src: '/cert_nxtwave_ai.jpg',
    description: 'Participated in a hands-on workshop on building Generative AI models, gaining skills essential for the AI era.',
  },
];

// Lightbox for full-screen image preview
const ImageLightbox: React.FC<{ src: string; title: string; onClose: () => void }> = ({ src, title, onClose }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    <div className="absolute inset-0 bg-black/92 backdrop-blur-sm" onClick={onClose} />
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.85, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="relative max-w-3xl w-full z-10"
    >
      <button
        onClick={onClose}
        className="absolute -top-10 right-0 text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm"
      >
        <X className="w-4 h-4" /> Close
      </button>
      <img
        src={src}
        alt={title}
        className="w-full rounded-2xl shadow-[0_0_80px_rgba(0,0,0,0.8)] border border-white/10"
      />
      <p className="text-center text-white/40 text-xs mt-3 font-mono">{title}</p>
    </motion.div>
  </motion.div>
);

const CredentialCard: React.FC<{ item: CredentialItem; index: number }> = ({ item, index }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <AnimatePresence>
        {lightboxOpen && item.type === 'image' && (
          <ImageLightbox src={item.src} title={item.title} onClose={() => setLightboxOpen(false)} />
        )}
      </AnimatePresence>

      <FadeIn delay={index * 0.1} y={30} className="h-full">
        <motion.div
          whileHover={{ y: -5, scale: 1.015 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="group relative flex flex-col h-full rounded-3xl bg-[#111111] border border-[#D7E2EA]/10 overflow-hidden hover:border-[#D7E2EA]/25 transition-colors duration-300"
          style={{ boxShadow: '0 10px 40px -15px rgba(0,0,0,0.7)' }}
        >
          {/* Preview area */}
          <div className="relative w-full aspect-[16/9] bg-[#0a0a0a] overflow-hidden flex items-center justify-center">
            {item.type === 'image' ? (
              <>
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* Click to expand overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  className="absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer"
                  onClick={() => setLightboxOpen(true)}
                >
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium px-5 py-2.5 rounded-full">
                    <Sparkles className="w-4 h-4" />
                    View Full Certificate
                  </div>
                </motion.div>
              </>
            ) : (
              /* PDF cards get an elegant document preview */
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6">
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${item.tagColor} shadow-lg`}>
                  <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <span className="text-[#D7E2EA]/30 text-xs font-mono uppercase tracking-widest">PDF Document</span>
              </div>
            )}
            {/* Top-left tag badge */}
            <div className={`absolute top-3 left-3 bg-gradient-to-r ${item.tagColor} text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg`}>
              {item.tag}
            </div>
          </div>

          {/* Card body */}
          <div className="flex flex-col flex-1 gap-2 p-5">
            <h3 className="text-[#D7E2EA] font-bold text-base leading-snug group-hover:text-white transition-colors duration-200">
              {item.title}
            </h3>
            <p className="text-[#D7E2EA]/40 text-xs uppercase tracking-widest leading-relaxed">{item.issuer}</p>
            <p className="text-[#D7E2EA]/55 text-sm leading-relaxed flex-1">{item.description}</p>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#D7E2EA]/8">
              <span className="text-[#D7E2EA]/30 text-xs font-mono">{item.date}</span>
              {item.type === 'image' ? (
                <button
                  onClick={() => setLightboxOpen(true)}
                  className="flex items-center gap-1.5 text-xs text-[#D7E2EA]/50 hover:text-[#D7E2EA] transition-colors duration-200 border border-[#D7E2EA]/10 hover:border-[#D7E2EA]/30 rounded-full px-3 py-1.5"
                >
                  <Sparkles className="w-3 h-3" /> Preview
                </button>
              ) : (
                <a
                  href={item.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex items-center gap-1.5 text-xs text-[#D7E2EA]/50 hover:text-[#D7E2EA] transition-colors duration-200 border border-[#D7E2EA]/10 hover:border-[#D7E2EA]/30 rounded-full px-3 py-1.5"
                >
                  <ExternalLink className="w-3 h-3" /> Open PDF
                </a>
              )}
            </div>
          </div>

          {/* Bottom gradient accent on hover */}
          <motion.div
            className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r ${item.tagColor} origin-left`}
            initial={{ scaleX: 0 }}
            whileHover={{ scaleX: 1 }}
            transition={{ duration: 0.35 }}
          />
        </motion.div>
      </FadeIn>
    </>
  );
};

const CredentialsSection: React.FC = () => (
  <section
    id="daksh-credentials"
    className="bg-white rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 z-20 relative px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
  >
    <div className="max-w-5xl mx-auto flex flex-col items-center">
      <FadeIn delay={0}>
        <h2 className="text-[#0C0C0C] font-black uppercase text-center text-[clamp(2.5rem,10vw,130px)] leading-none tracking-tight mb-4">
          Credentials
        </h2>
      </FadeIn>
      <FadeIn delay={0.1}>
        <p className="text-[#0C0C0C]/40 text-center font-light uppercase tracking-widest text-[clamp(0.7rem,1.5vw,1rem)] mb-16 max-w-lg mx-auto leading-relaxed">
          Certificates, internship & professional experience
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {credentials.map((item, i) => (
          <CredentialCard key={item.title} item={item} index={i} />
        ))}
      </div>
    </div>
  </section>
);


// --- PROJECTS SECTION ---

// Fallback project data (shown when Sanity returns nothing)
// Nutrify visual placeholder — rich gradient card used until real screenshots are added
const NutrifyPlaceholder: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`w-full h-full flex flex-col items-center justify-center gap-3 ${className}`}
    style={{ background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)' }}>
    <div className="text-4xl select-none">🥗</div>
    <span className="text-white/30 text-[10px] font-mono uppercase tracking-widest">nutrify.ai</span>
  </div>
);

const defaultProjects: ProjectData[] = [
  {
    num: '01',
    name: 'Face & Emotion Recognition',
    category: 'AI · Computer Vision · Sem 3 Mini-Project',
    link: 'https://face-and-emotion-recognization-powe-taupe.vercel.app/',
    img1: faceDetectImg,
    img2: faceNodesImg,
    img3: emotionUiImg,
  },
  {
    num: '02',
    name: 'Nutrify — AI Nutrition Tracker',
    category: 'Personal Project · AI · Health Tech',
    link: 'https://nutrify-sage.vercel.app/',
    img1: '__nutrify__',
    img2: '__nutrify__',
    img3: '__nutrify__',
  },
];

// Helper: renders either a real image or a styled placeholder
const ProjectImg: React.FC<{ src: string; alt: string; className?: string }> = ({ src, alt, className = '' }) => {
  if (src === '__nutrify__') return <NutrifyPlaceholder className={`rounded-2xl ${className}`} />;
  return <img src={src} alt={alt} className={`w-full h-full object-cover ${className}`} />;
};

const ProjectCard: React.FC<{ project: ProjectData; index: number }> = ({ project, index }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <FadeIn delay={index * 0.12} y={40} className="w-full">
      <motion.div
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        className="group relative w-full rounded-3xl border border-[#D7E2EA]/10 bg-[#111111] overflow-hidden transition-colors duration-300 hover:border-[#D7E2EA]/25"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-[#D7E2EA]/10">
          <div className="flex items-center gap-4">
            <span className="font-black text-[#D7E2EA]/20 text-4xl leading-none select-none">{project.num}</span>
            <div>
              <p className="text-[#D7E2EA]/40 text-xs uppercase tracking-widest">{project.category}</p>
              <h3 className="text-[#D7E2EA] font-bold text-lg sm:text-xl tracking-wide">{project.name}</h3>
            </div>
          </div>
          <motion.a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-[#D7E2EA]/15 text-[#D7E2EA] rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 shrink-0"
          >
            View
            <ExternalLink className="w-3.5 h-3.5" />
          </motion.a>
        </div>

        {/* Image grid */}
        <div className="grid grid-cols-2 gap-3 p-5 h-[260px] sm:h-[320px]">
          {/* Left column: two stacked images */}
          <div className="flex flex-col gap-3">
            <motion.div
              animate={{ scale: hovered ? 1.03 : 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="flex-1 rounded-2xl overflow-hidden bg-[#1a1a1a]"
            >
              <ProjectImg src={project.img1} alt={`${project.name} screenshot 1`} />
            </motion.div>
            <motion.div
              animate={{ scale: hovered ? 1.03 : 1 }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.05 }}
              className="flex-1 rounded-2xl overflow-hidden bg-[#1a1a1a]"
            >
              <ProjectImg src={project.img2} alt={`${project.name} screenshot 2`} />
            </motion.div>
          </div>
          {/* Right column: one large image */}
          <motion.div
            animate={{ scale: hovered ? 1.03 : 1 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.08 }}
            className="rounded-2xl overflow-hidden bg-[#1a1a1a] h-full"
          >
            <ProjectImg src={project.img3} alt={`${project.name} screenshot 3`} />
          </motion.div>
        </div>

        {/* Accent gradient line on hover */}
        <motion.div
          animate={{ opacity: hovered ? 1 : 0, scaleX: hovered ? 1 : 0 }}
          transition={{ duration: 0.35 }}
          className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 origin-left"
        />
      </motion.div>
    </FadeIn>
  );
};

const ProjectsSection: React.FC<{ projects: ProjectData[] }> = ({ projects }) => {
  return (
    <section
      id="daksh-projects"
      className="bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 z-20 relative px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <div className="max-w-5xl mx-auto flex flex-col items-center">
        <FadeIn delay={0}>
          <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-center text-[clamp(3rem,12vw,160px)] mb-4">
            Projects
          </h2>
        </FadeIn>
        <FadeIn delay={0.1}>
          <p className="text-[#D7E2EA]/50 text-center font-light uppercase tracking-widest text-[clamp(0.7rem,1.5vw,1rem)] mb-16 max-w-lg mx-auto leading-relaxed">
            Real builds — AI-powered computer vision to sustainability tools
          </p>
        </FadeIn>
        <div className="flex flex-col gap-6 w-full">
          {projects.map((project, i) => (
            <ProjectCard key={project.num + '-' + i} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};


// --- ASK THE DEV — CREATIVE INTERACTIVE FEATURE ---

const devAnswers: Record<string, string> = {
  'hello': '> Hey there! Daksh here. Ready to build something cool? 🚀',
  'hi': '> Hey! What do you want to know about me?',
  'who are you': '> I\'m Daksh — a developer, AI tinkerer, and content creator. I build things that think. 🧠',
  'what is your favorite project': '> My Face & Emotion Recognition app — live at vercel! Real-time AI that reads emotions from your webcam. Still feels like sci-fi. 👁️',
  'favorite project': '> Face & Emotion Recognition (Sem 3 mini-project). It detects faces + emotions in real-time. Check it live → https://face-and-emotion-recognization-powe-taupe.vercel.app/',
  'skills': '> Python, AI/ML, React, C, C++, Java. But my real superpower? I use AI as a force multiplier for everything I build. ⚡',
  'superpower': '> Vibe coding with AI. I can prototype an idea in hours that used to take weeks. It\'s not cheating — it\'s evolving. 😄',
  'tech stack': '> React 19 + TypeScript + Vite + Tailwind for frontend. Python for AI/ML. Sanity CMS for content. Hosted on AWS Amplify.',
  'aws': '> AWS Amplify powers this site! Global CDN, HTTPS, auto-deploys from GitHub. Chef\'s kiss. ☁️',
  'contact': '> Shoot me an email: dakshchoudhary160@gmail.com — or find me on LinkedIn and GitHub from the links above!',
  'github': '> github.com/sonu1612-coder — I push code regularly. Stars are appreciated 😅',
  'hobbies': '> Building projects, making dev tutorials, exploring AI tools, and convincing myself I\'ll sleep early. Results: mixed.',
  'coffee': '> Funny you ask — I run on caffeine and curiosity. Java the language, coffee the fuel. ☕',
  'ai': '> AI is my playground. I\'ve built emotion detection, an AI nutrition tracker (Nutrify), and more. I live for this stuff.',
  'nutrify': '> Nutrify is my personal project — an AI-powered nutrition tracker where you log meals and get smart calorie insights. Live at nutrify-sage.vercel.app 🥗',
  'why dev': '> Because writing code is the closest thing to actual magic — you type symbols and worlds appear. Still blows my mind.',
  'challenge': '> Hardest thing? Making AI feel human without it being creepy. That line is thinner than you\'d think.',
  'fun fact': '> I once debugged a Python script for 3 hours only to find I had a missing comma. The comma heard me cry. 🫥',
  'dream': '> Building an AI that genuinely helps people learn faster. Education + AI = my north star.',
};

const getDevAnswer = (input: string): string => {
  const lower = input.toLowerCase().trim();
  for (const key of Object.keys(devAnswers)) {
    if (lower.includes(key)) return devAnswers[key];
  }
  return `> "${input}" — hmm, that\'s classified intel. Try: "skills", "favorite project", "fun fact", or "why dev".`;
};

interface Message {
  role: 'user' | 'dev';
  text: string;
}

const AskTheDevModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'dev', text: '> Welcome to Daksh\'s terminal. Ask me anything. Try "skills", "favorite project", or "fun fact".' },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const userMsg: Message = { role: 'user', text: trimmed };
    const devMsg: Message = { role: 'dev', text: getDevAnswer(trimmed) };
    setMessages((prev) => [...prev, userMsg, devMsg]);
    setInput('');
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submit();
    if (e.key === 'Escape') onClose();
  };

  const suggestions = ['skills', 'favorite project', 'fun fact', 'why dev', 'hobbies'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 30 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="relative w-full max-w-lg bg-[#0e0e0e] border border-[#D7E2EA]/15 rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(182,0,168,0.2)]"
      >
        {/* Terminal title bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D7E2EA]/10 bg-[#141414]">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/70" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <span className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-3 text-[#D7E2EA]/50 text-xs font-mono tracking-widest uppercase">daksh@portfolio ~ ask</span>
          </div>
          <button onClick={onClose} className="text-[#D7E2EA]/40 hover:text-[#D7E2EA] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message log */}
        <div className="h-72 overflow-y-auto px-5 py-4 flex flex-col gap-3 font-mono text-sm">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <span
                className={`px-4 py-2.5 rounded-2xl max-w-[85%] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-purple-600/30 text-[#D7E2EA] border border-purple-500/20'
                    : 'text-[#9EFC98] border border-green-500/10 bg-green-900/10'
                }`}
              >
                {msg.role === 'user' && <span className="text-purple-400 mr-1">you:</span>}
                {msg.text}
              </span>
            </motion.div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Quick suggestions */}
        <div className="px-5 pb-2 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => { setInput(s); inputRef.current?.focus(); }}
              className="flex items-center gap-1 text-xs text-[#D7E2EA]/40 hover:text-[#D7E2EA]/80 border border-[#D7E2EA]/10 hover:border-[#D7E2EA]/25 rounded-full px-3 py-1 transition-colors duration-200 font-mono"
            >
              <ChevronRight className="w-3 h-3" />
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex items-center gap-3 px-5 pb-5 pt-2">
          <span className="text-green-400 font-mono text-sm select-none">~$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="ask me anything..."
            className="flex-1 bg-transparent text-[#D7E2EA] font-mono text-sm placeholder-[#D7E2EA]/25 outline-none caret-purple-400"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={submit}
            className="bg-purple-600/40 hover:bg-purple-600/70 border border-purple-500/30 text-white rounded-full p-2.5 transition-colors duration-200"
          >
            <Send className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Floating trigger button — always visible, with a pulse hint
const AskTheDevButton: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <AnimatePresence>{open && <AskTheDevModal onClose={() => setOpen(false)} />}</AnimatePresence>

      <motion.div
        className="fixed bottom-6 right-6 z-[900] flex flex-col items-end gap-2"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2, type: 'spring', stiffness: 260, damping: 20 }}
      >
        {/* Hint label */}
        <AnimatePresence>
          {!open && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="bg-[#141414] border border-[#D7E2EA]/15 text-[#D7E2EA]/70 text-xs font-mono px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap"
            >
              💬 Ask me anything →
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setOpen((v) => !v)}
          className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(182,0,168,0.5)] cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #7621B0 0%, #B600A8 50%, #BE4C00 100%)',
          }}
        >
          {/* Pulse ring */}
          <span className="absolute inset-0 rounded-full animate-ping opacity-30"
            style={{ background: 'linear-gradient(135deg, #7621B0, #B600A8)' }}
          />
          <Terminal className="w-6 h-6 text-white relative z-10" />
        </motion.button>
      </motion.div>
    </>
  );
};


// --- MAIN APP ---
function App() {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [services, setServices] = useState<ServiceData[]>(defaultServices);
  const [projects, setProjects] = useState<ProjectData[]>(defaultProjects);

  useEffect(() => {
    document.title = `${profile.name} -- Developer & Content Creator`;
  }, [profile.name]);

  useEffect(() => {
    const fetchCMSData = async () => {
      const cmsProfile = await getProfile();
      if (cmsProfile) {
        setProfile((prev) => ({
          ...prev,
          ...cmsProfile,
          profilePicture: cmsProfile.profilePicture || prev.profilePicture,
        }));
      }

      const cmsServices = await getServices();
      if (cmsServices && cmsServices.length > 0) {
        setServices(cmsServices);
      }

      const cmsProjects = await getProjects();
      if (cmsProjects && cmsProjects.length > 0) {
        setProjects(cmsProjects);
      }
    };

    fetchCMSData();
  }, []);

  return (
    <div style={{ overflowX: 'clip' }} className="w-full bg-[#0C0C0C] relative">
      <CinematicHero profile={profile} />
      <DakshHero profile={profile} />
      <FeaturedVideoSection />
      <AboutSection profile={profile} />
      <ServicesSection services={services} />
      <SkillsSection />
      <CredentialsSection />
      <ProjectsSection projects={projects} />
      <ContactFooterSection profile={profile} />
      <AskTheDevButton />
    </div>
  );
}

export default App;
