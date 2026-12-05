'use client';

import { useState } from 'react';
import { ArrowRight, BadgeCheck, MapPin, Play, Youtube } from 'lucide-react';

/* ---------- Data: replace with your real sellers and videos ---------- */
const CHANNEL_URL = 'https://www.youtube.com/@koombo'; // your Koombo channel

type Story = {
  youtubeId: string;      // the part after v= in the YouTube link
  title: string;
  shop: string;
  owner: string;
  city: string;
  duration: string;       // e.g. "4:32"
  views: string;          // e.g. "2.1K views"
  avatar?: string;        // seller or company profile image URL
  thumbnail?: string;     // optional custom thumbnail; defaults to the YouTube one
  tint: string;
};

const STORIES: Story[] = [
  {
    youtubeId: 'dQw4w9WgXcQ',
    title: 'From five dresses to weekly orders across Ghana',
    shop: 'Adwoa Threads',
    owner: 'Adwoa Mensah',
    city: 'Sunyani',
    duration: '5:12',
    views: '3.4K views',
    tint: '#E9DDF7',
  },
  {
    youtubeId: 'dQw4w9WgXcQ',
    title: 'How I keep my farm boxes fresh from field to door',
    shop: 'Kojo Fresh Basket',
    owner: 'Kojo Asante',
    city: 'Techiman',
    duration: '3:48',
    views: '1.9K views',
    tint: '#D8EFE3',
  },
  {
    youtubeId: 'dQw4w9WgXcQ',
    title: 'My first ten orders came from one WhatsApp Status',
    shop: 'Nana Beauty Room',
    owner: 'Nana Ama Boateng',
    city: 'Kumasi',
    duration: '4:05',
    views: '2.7K views',
    tint: '#FBE7C8',
  },
  {
    youtubeId: 'dQw4w9WgXcQ',
    title: 'Answering every message the same day',
    shop: 'Yaw Gadget Hub',
    owner: 'Yaw Owusu',
    city: 'Accra',
    duration: '6:20',
    views: '1.2K views',
    tint: '#DCE7FA',
  },
];

/* ---------- Helpers ---------- */
const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const defaultThumb = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

function Avatar({ src, name, size }: { src?: string; name: string; size: number }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size };
  return (
    <span
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#5420A8] font-bold text-white ring-2 ring-white"
      style={{ ...style, fontSize: size * 0.38 }}
    >
      {initials(name)}
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  );
}

function Thumb({ story, large = false }: { story: Story; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-xl sm:rounded-2xl"
      style={{ backgroundColor: story.tint }}
    >
      {/* Shown behind the image, and on its own if the thumbnail can't load */}
      <span
        className={`absolute inset-0 grid place-items-center font-black text-[#5420A8]/25 ${
          large ? 'text-7xl sm:text-8xl' : 'text-3xl sm:text-4xl'
        }`}
        aria-hidden
      >
        {initials(story.shop)}
      </span>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={story.thumbnail ?? defaultThumb(story.youtubeId)}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" aria-hidden />

      {large && (
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#35106F] sm:left-4 sm:top-4">
          <Youtube size={14} aria-hidden /> Seller story
        </span>
      )}

      <span
        className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#5420A8] shadow-lg transition group-hover:scale-110 group-hover:bg-[#FFD84D] group-focus-visible:scale-110 ${
          large ? 'h-14 w-14 sm:h-[72px] sm:w-[72px]' : 'h-9 w-9 sm:h-11 sm:w-11'
        }`}
        aria-hidden
      >
        <Play size={large ? 28 : 18} fill="currentColor" className="ml-0.5" />
      </span>

      <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-white sm:text-xs">
        {story.duration}
      </span>
    </div>
  );
}

function FeaturedStory({ story }: { story: Story }) {
  return (
    <a
      href={watchUrl(story.youtubeId)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch "${story.title}" by ${story.shop} on YouTube (opens in a new tab)`}
      className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5420A8]"
    >
      <Thumb story={story} large />
      <div className="mt-4 flex gap-3">
        <Avatar src={story.avatar} name={story.shop} size={44} />
        <div className="min-w-0">
          <h3 className="text-lg font-extrabold leading-snug text-[#35106F] sm:text-2xl">{story.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[#5B5266]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#1E1033]">
              {story.shop} <BadgeCheck size={14} className="text-[#5420A8]" aria-label="Verified seller" />
            </span>
            <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden />{story.city}</span>
            <span>{story.views}</span>
          </p>
        </div>
      </div>
    </a>
  );
}

function StoryRow({ story }: { story: Story }) {
  return (
    <a
      href={watchUrl(story.youtubeId)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch "${story.title}" by ${story.shop} on YouTube (opens in a new tab)`}
      className="group flex gap-3 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5420A8]"
    >
      <div className="w-[42%] max-w-[210px] shrink-0 sm:w-[46%] lg:w-[44%]">
        <Thumb story={story} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-[14px] font-bold leading-snug text-[#1E1033] group-hover:text-[#5420A8] sm:text-[15px]">
          {story.title}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#5B5266]">
          <Avatar src={story.avatar} name={story.shop} size={20} />
          <span className="truncate font-semibold">{story.shop}</span>
        </p>
        <p className="mt-0.5 truncate text-xs text-[#77717E]">
          {story.city} · {story.views}
        </p>
      </div>
    </a>
  );
}

export default function SellerSpotlight() {
  const [featured, ...others] = STORIES;

  return (
    <section
      aria-labelledby="spotlight-title"
      className="bg-[#FBF9FE] py-12 sm:py-16 lg:py-20"
      style={{ fontFamily: 'Inter, "Segoe UI", Arial, sans-serif' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2 id="spotlight-title" className="text-3xl font-black leading-tight tracking-tight text-[#35106F] sm:text-4xl">
              Seller spotlight
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-[#5B5266] sm:text-base sm:leading-7">
              Hear Koombo sellers tell their own stories, and learn what helps them win customers.
            </p>
          </div>
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-[#35106F] ring-1 ring-[#E6DDF3] transition hover:bg-[#F3EDFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5420A8]"
          >
            <Youtube size={17} aria-hidden /> Watch more on YouTube <ArrowRight size={16} aria-hidden />
          </a>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-10">
          <FeaturedStory story={featured} />
          <div className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {others.map((s) => (
              <StoryRow key={s.shop} story={s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}