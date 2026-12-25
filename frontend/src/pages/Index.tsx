import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import SailHero from "@/components/site/SailHero";
import Tracks from "@/components/site/home/Tracks";
import Doors from "@/components/site/home/Doors";
import Match from "@/components/site/home/Match";
import Year from "@/components/site/home/Year";
import DayNight from "@/components/site/home/DayNight";
import Cities from "@/components/site/home/Cities";
import Sealed from "@/components/site/home/Sealed";
import Passes from "@/components/site/home/Passes";
import { home } from "@/content/site";

const Index = () => (
  <Layout>
    <Seo title={home.h1} description={home.lead} />
    <SailHero />
    <Tracks />
    <Doors />
    <Match />
    <Year />
    <DayNight />
    <Cities />
    <Sealed />
    <Passes />
  </Layout>
);

export default Index;
