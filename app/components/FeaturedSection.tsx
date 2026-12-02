import Link from 'next/link';

export default function FeaturedSection() {
  return (
    <section
      aria-labelledby="featured-heading"
      className="border-y border-[#ECE8E2] bg-[#FBFAF8] px-4 py-2.5 sm:py-3"
    >
      <div className="mx-auto flex max-w-[1100px] items-center justify-center gap-2">
        <h2
          id="featured-heading"
          className="m-0 text-[8px] font-medium uppercase leading-none tracking-[0.12em] text-[#77716B] sm:text-[9px]"
        >
          Featured on
        </h2>
        <Link
          href="https://www.producthunt.com/search?q=Koombo"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Find Koombo on Product Hunt"
          className="group inline-flex items-center gap-1.5 rounded-md py-0.5 transition-opacity hover:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DA552F]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className="h-[14px] w-[14px] shrink-0 sm:h-5 sm:w-5"
          >
            <path
              d="M40 20c0 11.046-8.954 20-20 20S0 31.046 0 20 8.954 0 20 0s20 8.954 20 20"
              fill="#DA552F"
            />
            <path
              d="M22.667 20H17v-6h5.667a3 3 0 0 1 0 6m0-10H13v20h4v-6h5.667a7 7 0 0 0 0-14"
              fill="#FFFFFF"
            />
          </svg>
          <span
            aria-hidden="true"
            className="text-[10px] font-semibold leading-none tracking-tight text-[#252525] sm:text-xs"
          >
            Product Hunt
          </span>
        </Link>
      </div>
    </section>
  );
}