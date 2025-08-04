import React, { Fragment, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui-reusable/button";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import toast from "react-hot-toast";
import UserTabContentSection from "./user-tab-content-section";

UserCompanyDetailContentPage.propTypes = {
  userId: PropTypes.string,
  onSuccess: PropTypes.func,
  jobs: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      id: PropTypes.number,
      shiftTiming: PropTypes.string,
      hourlyRate: PropTypes.string,

      workMode: PropTypes.string,
      yearsOfExperience: PropTypes.string,
      short_description: PropTypes.string,
      tags: PropTypes.arrayOf(PropTypes.string),
      createAt: PropTypes.string,
      savedUsers: PropTypes.arrayOf(PropTypes.number),
    })
  ),
  jobsByCompany: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      id: PropTypes.number,
      shiftTiming: PropTypes.string,
      hourlyRate: PropTypes.string,

      workMode: PropTypes.string,
      yearsOfExperience: PropTypes.string,
      short_description: PropTypes.string,
      tags: PropTypes.arrayOf(PropTypes.string),
      createAt: PropTypes.string,
      savedUsers: PropTypes.arrayOf(PropTypes.number),
    })
  ),

  company: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      name: PropTypes.string,
      description: PropTypes.string,
      logo: PropTypes.string,
      followers: PropTypes.arrayOf({
        userId: PropTypes.number,
        id: PropTypes.number,
        companyId: PropTypes.number,
      }),
    })
  ),
};

function UserCompanyDetailContentPage(props) {
  const { company, userId, jobs, onSuccess, jobsByCompany } = props;
  const [isLoading, setIsLoading] = useState(false);

  const axiosPrivate = useAxiosPrivate();
  const [localFollowers, setLocalFollowers] = useState([]);

  useEffect(() => {
    if (company?.followers) {
      setLocalFollowers(company.followers);
    }
  }, [company]);
  // Check if all required data is loaded
  const isFollower = localFollowers.some(
    (follower) => follower.userId === Number(userId)
  );
  const onCLickAddRemoveFollower = async () => {
    try {
      setIsLoading(true);
      const response = await axiosPrivate.post(
        `users/company/${company.id}/toggle-save`
      );
      if (response.data?.followers) {
        setLocalFollowers(response.data.followers);
      }

      if (response.status === 201) {
        toast.success("Company followed successfully");
      } else {
        toast.error("Company unfollowed from saved");
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.log(error);
      toast.error("something went wrong");
      setLocalFollowers(company?.followers || []);
    } finally {
      setIsLoading(false);
    }
  };

  if (!company || !jobs || !userId || !jobsByCompany)
    return <div>Loading...</div>;

  return (
    <div className="w-full rounded-2xl bg-white p-4 z-50 -mt-8">
      <div className="flex-col w-full px-4">
        {/* company details */}

        <div className="w-full flex items-center justify-between -m-12 ">
          <div className="flex items-end justify-end space-x-4 pl-12">
            {company?.logo && (
              <div className="aspect-square w-auto bg-white h-32 rounded-2xl border flex items-center justify-center relative overflow-hidden p-3">
                <img
                  width={120}
                  height={120}
                  alt={company?.name}
                  src={company?.logo}
                  className="object-contain"
                ></img>
              </div>
            )}

            {/* name content */}
            <div className="flex-col space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-sans font-bold text-neutral-700 capitalize">
                  {company?.name}
                </h2>
                <p className="text-muted-foreground text-sm">{`(${company?.followers?.length}) following`}</p>
              </div>
              <p className="text-muted-foreground text-sm">
                Leveraging Technology to Provide Better Services
              </p>

              <div className=" flex items-center gap-2 flex-warp">
                <p className="border px-2 py-1 text-sm text-muted-foreground whitespace-nowrap rounded-lg">
                  Management Consilting
                </p>
                <p className="border px-2 py-1 text-sm text-muted-foreground whitespace-nowrap rounded-lg">
                  IT services & Consulting
                </p>
                <p className="border px-2 py-1 text-sm text-muted-foreground whitespace-nowrap rounded-lg">
                  Private
                </p>
                <p className="border px-2 py-1 text-sm text-muted-foreground whitespace-nowrap rounded-lg">
                  Coporate
                </p>
                <p className="border px-2 py-1 text-sm text-muted-foreground whitespace-nowrap rounded-lg">
                  B2B
                </p>
              </div>
            </div>
          </div>
          <Button
            type="button"
            onClick={onCLickAddRemoveFollower}
            className={cn(
              "w-24 rounded-full hover:shadow-md flex items-center justify-center border",
              isFollower
                ? "border-purple-500 text-purple-600 hover:bg-purple-50"
                : "border-purple-500 bg-purple-600 text-white hover:bg-purple-700"
            )}
            variant={isFollower ? "outline" : "default"}
          >
            {isLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : isFollower ? (
              "Unfollow"
            ) : (
              <>
                <Plus className="w-4 h-4 mr-1" />
                Follow
              </>
            )}
          </Button>
        </div>
        {/* tab-content-section */}
        <UserTabContentSection
          userId={userId}
          jobs={jobs}
          company={company}
          jobsByCompany={jobsByCompany}
          onSuccess={onSuccess}
        ></UserTabContentSection>
      </div>
    </div>
  );
}

export default UserCompanyDetailContentPage;
