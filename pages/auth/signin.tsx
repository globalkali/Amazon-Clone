import Footer from "@/components/Footer";
import Header from "@/components/Header/Header";
import MenuSideBar from "@/components/Header/MenuSidebar";
import SignInPage from "@/components/User/SignInPage";

import { getProviders, getCsrfToken, getSession } from "next-auth/react";
import { safePath } from "@/utils/safePath";
import { isDemo } from "@/utils/demo";
import { DEMO_PASSWORD } from "@/utils/demoStore";
import { isAdminPath, visibleAdminLogin } from "@/utils/adminLogin";
import { getToken } from "next-auth/jwt";

const SignIn = ({ providers, csrfToken, callbackUrl, demoLogin, adminLogin, signedInAs }: any) => {
    providers = Object.values(providers || {});
    
    return ( 
        <>
            <Header />
                <main className="bg-slate-100 w-full h-auto">
                    <SignInPage providers={providers} csrfToken={csrfToken} callbackUrl={callbackUrl} demoLogin={demoLogin} adminLogin={adminLogin} signedInAs={signedInAs} />
                </main>
            <Footer />
            <MenuSideBar />
        </>
     );
}
 
export default SignIn;



export const getServerSideProps = async (context: any) => {
    const { req, query } = context;
    const callbackUrl = safePath(query?.callbackUrl, process.env.NEXTAUTH_URL);
    // console.log('call:',callbackUrl, query, context)

    const session = await getSession({req});

    // The role comes from the token, the same place middleware.ts reads it, so the two never redirect in a loop.
    const token = await getToken({ req, secret: process.env.JWT_SECRET, secureCookie: process.env.NODE_ENV === "production" });
    const needsAdmin = isAdminPath(callbackUrl) && token?.role !== "admin";

    if(session && !needsAdmin) {
        return {
            redirect: {
                destination: callbackUrl,
                permanent: false
            }
        }
    }
    const csrfToken = await getCsrfToken(context);
    const providers = await getProviders();

    return{
        props: {
            providers,
            csrfToken,
            callbackUrl,
            demoLogin: isDemo() ? { password: DEMO_PASSWORD } : null,
            adminLogin: visibleAdminLogin(callbackUrl),
            signedInAs: session?.user?.name || null
        }
    }
}