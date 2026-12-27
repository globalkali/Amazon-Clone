// Sub-categories now live on the Category page; keep the old URL working.
export default function SubCategoriesRedirect() {
    return null;
}

export async function getServerSideProps() {
    return { redirect: { destination: "/admin/dashboard/categories", permanent: false } };
}
