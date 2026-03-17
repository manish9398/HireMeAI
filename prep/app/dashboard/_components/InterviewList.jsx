"use client";

import { useUser } from "@clerk/nextjs";
import React, { useEffect, useState } from "react";
import InterviewItemCard from "./InterviewItemCard";

function InterviewList() {

  const { user } = useUser();

  const [interviewList, setInterviewList] = useState([]);

  useEffect(() => {
    if (user) {
      GetInterviewList();
    }
  }, [user]);

  const GetInterviewList = async () => {
    try {

      const res = await fetch("/api/interview");

      const data = await res.json();

      console.log("Interview Data:", data);

      setInterviewList(data);

    } catch (error) {

      console.error("Error fetching interviews:", error);

    }
  };

  return (
    <div>

      <h2 className="font-medium text-xl">
        Previous Mock Interview
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3">

        {interviewList?.length > 0 ? (

          interviewList.map((interview, index) => (
            <InterviewItemCard interview={interview} key={index} />
          ))

        ) : (

          <p>No Interviews Found</p>

        )}

      </div>

    </div>
  );
}

export default InterviewList;