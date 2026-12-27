import Footer from "@/components/Footer";
import Header from "@/components/Header/Header";
import MenuSideBar from "@/components/Header/MenuSidebar";
import ResetPage from "@/components/User/ResetPage";
import { readPasswordResetToken } from "@/utils/tokens";
import { getSession } from "next-auth/react";

const Reset = ({ token }: any) => {
    return (
        <>
            <Header />
            <main className="bg-slate-100 w-full h-auto">
                <ResetPage token={token} />
            </main>
            <Footer />
            <MenuSideBar />
        </>
    );
};

export default Reset;

export const getServerSideProps = async (context: any) => {
    const { query, req } = context;

    const session = await getSession({ req });
    if(session) {
        return {
            redirect: {
                destination: "/",
                permanent: false
            }
        }
    }

    const token = query.token;
    if (!readPasswordResetToken(token)) {
        return { redirect: { destination: "/auth/forgot", permanent: false } };
    }

    return {
        props: {
            token,
        },
    };
};
