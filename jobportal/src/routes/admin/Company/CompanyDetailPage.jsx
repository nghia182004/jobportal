// CompanyDetailPage.jsx
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { ArrowLeft, LayoutDashboard, ListCheck, Network } from "lucide-react";

import IconBadge from "@/components/ui-reusable/icon-badge";
import NameForm from "@/components/ui-company/nameForm";
import DescriptionForm from "@/components/ui-company/descriptionForm";
import LogoForm from "@/components/ui-company/logoForm";
import SocialContactForm from "@/components/ui-company/socialContactForm";
import CoverImageForm from "@/components/ui-company/coverImageForm";
import OverViewForm from "@/components/ui-company/overViewForm";
import WhyJoinUsForm from "@/components/ui-company/whyJoinUsForm";

const CompanyDetailPage = () => {
  const { companyId } = useParams();
  const axiosPrivate = useAxiosPrivate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    const fetchCompany = async () => {
      try {
        const response = await axiosPrivate.get(
          `/admin/companies/${companyId}`, // URL encode
          {
            signal: controller.signal,
          }
        );
        setCompany(response.data);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/companies", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCompany();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [companyId, refreshCount]); // Add refreshCount to dependencies

  if (loading || !company) return <div>Loading...</div>;

  const requiredFields = [
    company.name,
    company.description,
    company.logo,
    company.coverImage,
    company.mail,
    company.website,
    company.linkedIn,
    company.address_line_1,
    company.address_line_2,
    company.city,
    company.state,
    company.zipcode,
    company.overview,
    company.whyJoinUs,
  ];

  const totalFields = requiredFields.length;
  const completedFields = requiredFields.filter(Boolean).length;
  const completionText = `(${completedFields}/${totalFields})`;

  const isComplete = requiredFields.every(Boolean);

  return (
    <>
      {company ? (
        <div className="p-6">
          <Link to={"/admin/companys"}>
            <div className="flex items-center gap-3 text-sm text-neutral-500 hover:text-black">
              <ArrowLeft className="w-4 h-4"> </ArrowLeft>
              Back
            </div>
          </Link>
          {/* Title */}
          <div className="flex items-center justify-between my-4">
            <div className="flex flex-col gap-y-2">
              <h1 className="text-2xl font-medium"> Company Setup</h1>
              <span className="text-sm text-neutral-500">
                Complete All Fields {completionText}
              </span>
            </div>
          </div>

          {/* container */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
            {/* left container */}
            <div>
              {/* title */}
              <div className="flex items-center gap-x-2">
                <IconBadge icon={LayoutDashboard} />
                <h2 className="text-xl text-neutral-700">
                  Customize your company
                </h2>
              </div>
              {/* name form */}
              <NameForm
                initialData={company}
                companyId={company.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></NameForm>
              {/* description form */}
              <DescriptionForm
                initialData={company}
                companyId={company.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></DescriptionForm>
              {/* logo form */}
              <LogoForm
                initialData={company}
                companyId={company.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></LogoForm>
            </div>

            {/* right container */}

            <div className="space-y-6 ">
              <div>
                <div className="flex items-center gap-x-2">
                  <IconBadge icon={Network}></IconBadge>
                  <h2 className="text-xl">Company Social Contact</h2>
                  {/* social form */}
                </div>
                <SocialContactForm
                  initialData={company}
                  companyId={company.id}
                  onSuccess={() => setRefreshCount((prev) => prev + 1)}
                ></SocialContactForm>
                {/* cover image */}
                <CoverImageForm
                  initialData={company}
                  companyId={company.id}
                  onSuccess={() => setRefreshCount((prev) => prev + 1)}
                ></CoverImageForm>
              </div>
            </div>

            {/* overview */}
            <div className="col-span-2">
              <OverViewForm
                initialData={company}
                companyId={company.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></OverViewForm>
              <WhyJoinUsForm
                initialData={company}
                companyId={company.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></WhyJoinUsForm>
            </div>
          </div>
        </div>
      ) : (
        navigate("/admin/companies", { replace: true })
      )}
    </>
  );
};

export default CompanyDetailPage;
