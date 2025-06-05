import Feed from "@components/Feed";
import Footer from "@components/Footer";

const Home = () => {
    return (
        <section className="w-full flex-center flex-col">
            <h1 className="head_text text-center">
                {/*Unity Connect*/}

                <span className="text-center marine_gradient">Finn medlemmer og bygg forbindelser</span>
            </h1>
            <p className="desc text-center">
                Unity Connect er en plattform for broderskapets medlemmer til å finne, koble og samarbeide med hverandre - nåværende og tidligere
            </p>

            {/* Feed */}
            <Feed />
            <Footer />
        </section>
    )
}

export default Home
