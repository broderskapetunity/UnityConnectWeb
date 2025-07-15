import Image from "next/image";

const Home = () => (
  <section className="relative mt-28 flex h-[60vh] w-full overflow-hidden bg-black text-white">
    <Image
      src="/assets/images/backgroundimg_frontpage.avif"
      alt="Forside"
      fill
      className="object-cover"
      priority
    />
    <div className="absolute inset-0 flex items-center justify-center">
      <Image
        src="/assets/images/SAV.avif"
        alt="Unity Logo"
        fill
        className="object-contain"
        priority
      />
    </div>
  </section>
);

export default Home;
