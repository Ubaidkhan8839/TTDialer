"use client";
import MultiSelect, { Option } from "../../../forms/MultiSelect";
import { useEffect, useLayoutEffect, useState } from "react";

// PROJECT IMPORT
import {
  useUserOptions,
  userOptionsGet,
} from "@/redux/slice/tenant-admin/userSlice";
import {
  useAllUserPerformance,
  useUserPerformance,
  userPerformanceAllGet,
  userPerformanceAllSearch,
  userPerformanceGet,
  userPerformanceSearch,
} from "@/redux/slice/tenant-admin/userPerformanceSlice";
import { useAppDispatch } from "@/redux/hooks";
import { Danger } from "@/redux/services/toasterServices";
import UserPerformancePopup from "@/components/tenant-admin/user-performance/UserPerformancePopup";
import { Select } from "@/components/forms";
import { DatePicker } from "@/components/pickers";
import { Head, Icon, Table } from "@/components/ui-components";
import { formatDate } from "@/helperFunctions";
import { SEARCH_ERROR_MESSAGE } from "@/config/constant";
import DispositionInformation from "@/components/tenant-admin/user-performance/DispositionInformation";

// THIRD-PARTY IMPORT
import { useDebouncedCallback } from "use-debounce";
import Cookies from "js-cookie";

// TYPES IMPORT
import { UserPerformanceFilterTypes } from "@/types/advancedFilterTypes";
import { FilterTypes } from "@/types/filterTypes";
import { ColumnsType } from "@/types/tableTypes";
import { ManagerPageTypes } from "@/types/formTypes";

// NAME STATE
const initialValues: UserPerformanceFilterTypes = {
  startdate: {
    key: "startdate",
    val: new Date().setHours(0, 0, 1),
    dropdown: "4",
  },
  enddate: {
    key: "enddate",
    val: new Date().setHours(23, 59, 59),
    dropdown: "4",
  },
  user_uuid: { key: "user_uuid", val: [], dropdown: "4" },
};

// DATA
const headers: any = [
  { label: "User", key: "username" },
  { label: "Inbound Call Count", key: "inbound_call_count" },
  { label: "Outbound Call Count", key: "outbound_call_count" },
  { label: "Average Call Duration", key: "acd" },
  { label: "Login Hours", key: "login_hours" },
  { label: "Net Login Hours", key: "net_login_hours" },
  { label: "Idle Hours", key: "total_idle_time" },
  { label: "Talktime", key: "talk_time" },
  { label: "BreakTime", key: "break_time" },
  { label: "ACW", key: "total_acw_time" },
  { label: "Pause Duration", key: "total_pause_time" }
];

const UserPerformance = (props: ManagerPageTypes) => {
  const { managerName = null, name = null } = props;
  const dispatch = useAppDispatch();
  const userOptions = useUserOptions();

  const userPerformance = useUserPerformance();
  const allUserPerformance = useAllUserPerformance();
  const [loading, setLoading] = useState<boolean>(true);
  const [csvLoading, setCsvLoading] = useState<boolean>(false);
  const [isCsvDownload, setIsCsvDownload] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterTypes>({
    page: 1,
    limit: 10,
    search: "",
    isAdvance: false,
  });
  const [data, setData] = useState<any>(initialValues);
  const [columnsVisible, setColumnsVisible] = useState<boolean>(false);
  const [infoData, setInfoData] = useState<any>(null);

  const [optionSelected, setSelected] = useState<Option[] | null>();
  const handleChange = (selected: Option[]) => {
    setSelected(selected);
  };

  const columns: ColumnsType[] = [
    {
      name: "username",
      title: "User",
      sortable: true,
    },
    {
      name: "inbound_call_count",
      title: "Inbound Call",
      sortable: true,
    },
    {
      name: "outbound_call_count",
      title: "Outbound Call",
      sortable: true,
    },
    {
      name: "acd",
      title: "ACD",
      sortable: true,
    },
    {
      name: "login_hours",
      title: "Login Time(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "net_login_hours",
      title: "Net Login Time(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "total_idle_time",
      title: "Idle Time(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "talk_time",
      title: "Talk time(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "break_time",
      title: "Break Time(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "total_acw_time",
      title: "ACW(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "total_pause_time",
      title: "Pause Duration(HH:MM:SS)",
      sortable: true,
    },
    {
      name: "disposition",
      title: "Disposition",
      action: (row: any) => {
        return (
          <>
            <div className="flex gap-2">
              <Icon
                className="cursor-pointer"
                tooltip="Info"
                name="InfoCircle"
                width={20}
                height={20}
                alt="info"
                onClick={() => {
                  setInfoData(row?.user_uuid);
                }}
              />
            </div>
          </>
        );
      },
    },
  ];

  //On component mount check filter data
  useEffect(() => {
    let storageData = Cookies.get("searched_filter_UPR");
    if (storageData != null && storageData != undefined) {
      let payload = JSON.parse(storageData);
      const userIds: any = [];
      for (let index = 0; index < payload?.["user_uuid"]?.["val"]?.length; index++) {
        const user = payload["user_uuid"]["val"][index];
        userIds.push(user['value']);
      }
      setData({
        ...data,
        startdate: {
          key: "startdate",
          val: payload?.startdate
            ? new Date(payload?.startdate)
            : new Date().setHours(0, 0, 1),
        },
        enddate: {
          key: "enddate",
          val: payload?.enddate
            ? new Date(payload?.enddate)
            : new Date().setHours(23, 59, 59),
        },
        user_uuid: {
          key: "user_uuid",
          val: userIds?.length ? userIds?.split(",") : [],
        },
      });
      setFilter({ ...filter, isAdvance: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    /*if (filter?.isAdvance) {
                onSearchData();
            } else {
                onGetData();
            }*/
    if (filter?.isAdvance ) {
    // if (filter?.isAdvance && data["user_uuid"]["val"].length != 0) {
      onGetData();
    } else if (!filter?.isAdvance) {
      onGetData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => {
    onGetUserOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Preapring Data for Export File
  const prepareExportProps = () => {
    const data = allUserPerformance?.data || [];
    return { headers, data, filename: "User Performance.csv" };
  };

  // Fetching User Options
  const onGetUserOptions = async () => {
    try {
      await dispatch(userOptionsGet());
    } catch (err) {
      console.error("Get User Options Err =-=>", err);
    }
  };

  // Fetching User Performance Data
  const onGetData = useDebouncedCallback(async () => {
    // if (filter?.isAdvance && !data["user_uuid"]["val"]?.length) {
    //     Danger("Please select any user");
    //     return false;
    // }else{
    setLoading(true);
    try {
      const userIds: any = [];
      for (let index = 0; index < data?.["user_uuid"]?.["val"]?.length; index++) {
        const user = data["user_uuid"]["val"][index];
        userIds.push(user['value']);
      }
      //Search Data
      const payload: any = {
        [data["startdate"]["key"]]: formatDate(data["startdate"]["val"], true),
        [data["enddate"]["key"]]: formatDate(data["enddate"]["val"], true),
        [data["user_uuid"]["key"]]: userIds?.length
          ? userIds?.join(",")
          : "",
        ...filter,
      };
      Object.entries(payload)?.forEach(([key, val]: any) => {
        if (!val) {
          delete payload[key];
        }
      });

      // const params = { ...filter };
      delete payload["isAdvance"];
      await dispatch(userPerformanceGet(payload)).unwrap();
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error("Get User Performance Err =-=>", err);
    }
    // }
  }, 500);

  // Fetching All User Performance Data
  const onGetAllUserPerformance = async () => {
    setCsvLoading(true);
    try {
      if (filter?.isAdvance) {
        const userIds = [];
        for (let index = 0; index < data?.["user_uuid"]?.["val"]?.length; index++) {
          const user = data["user_uuid"]["val"][index];
          userIds.push(user['value']);
        }
        const payload = {
          [data["startdate"]["key"]]: formatDate(
            data["startdate"]["val"],
            true
          ),
          [data["enddate"]["key"]]: formatDate(data["enddate"]["val"], true),
          [data["user_uuid"]["key"]]: userIds?.length ? userIds?.join(',') : "",
          page: filter?.page,
          limit: userPerformance?.count || 0,
        };
        Object.entries(payload)?.forEach(([key, val]: any) => {
          if (!val) {
            delete payload[key];
          }
        });
        await dispatch(userPerformanceAllSearch(payload)).unwrap();
        setCsvLoading(false);
        setIsCsvDownload(true);
      } else {
        const params = { ...filter };
        params["limit"] = userPerformance?.count || 0;
        delete params["isAdvance"];
        await dispatch(userPerformanceAllGet(params)).unwrap();
        setCsvLoading(false);
        setIsCsvDownload(true);
      }
    } catch (err) {
      console.error("Get All User Performance Err =-=>", err);
      setCsvLoading(false);
    }
  };

  // Advance Search - Trigger when left side Input or Select value change
  const handleChnage = (key: string, val: string) => {
    setData({
      ...data,
      [key]: { ...data[key], val: val },
    });
  };

  // Advance Search - Searching Data API call
  // const onSearchData = async () => {
  //   if (
  //     data["user_uuid"]["val"].length == 0 ||
  //     data["startdate"]["val"] == "" ||
  //     data["enddate"]["val"] == ""
  //   ) {
  //     //  Danger("Please select all fileds to perform search");
  //     return false;
  //   } else {
  //     setLoading(true);
  //     try {
  //       const userIds = [];
  //       for (let index = 0; index < data["user_uuid"]["val"]?.length; index++) {
  //         const user = data["user_uuid"]["val"][index];
  //         userIds.push(user['value']);
  //       }
  //       const payload = {
  //         [data["startdate"]["key"]]: formatDate(
  //           data["startdate"]["val"],
  //           true
  //         ),
  //         [data["enddate"]["key"]]: formatDate(data["enddate"]["val"], true),
  //         [data["user_uuid"]["key"]]: userIds?.length
  //           ? userIds?.join(",")
  //           : "",
  //       };
  //       Object.entries(payload)?.forEach(([key, val]: any) => {
  //         if (!val) {
  //           delete payload[key];
  //         }
  //       });
  //       Cookies.set("searched_filter_UPR", JSON.stringify(payload));
  //       await dispatch(userPerformanceSearch(payload)).unwrap();
  //       setLoading(false);
  //     } catch (e: any) {
  //       setLoading(false);
  //       console.error("Search data Err --->", e.message);
  //     }
  //   }
  // };
const onSearchData = () => {
  if (
    data["startdate"]["val"] === "" ||
    data["enddate"]["val"] === ""
  ) {
    return;
  }

  const userIds = data["user_uuid"]["val"]?.map(
    (user: any) => user.value
  );

  const payload = {
    [data["startdate"]["key"]]: formatDate(data["startdate"]["val"], true),
    [data["enddate"]["key"]]: formatDate(data["enddate"]["val"], true),
    [data["user_uuid"]["key"]]: userIds?.length ? userIds.join(",") : "",
  };

  Object.entries(payload).forEach(([key, val]) => {
    if (!val) delete payload[key];
  });

  // cookies save
  Cookies.set("searched_filter_UPR", JSON.stringify(payload));

  // trigger API indirectly
  setFilter((prev) => ({
    ...prev,
    page: 1,
    limit: 10,
    isAdvance: true,
  }));
};

  // Advance Search Fields Empty & Fetching User Performance Data
  const onEmptySearch = () => {
    Cookies.remove("searched_filter_UPR");
    setData(initialValues);
    setFilter({
      ...filter,
      page: 1,
      limit: 10,
      isAdvance: false,
    });
  };

  return (
    <div className="bg-white p-5 rounded-[25px]">
      <Head
        name="up"
        length={userPerformance?.count || ""}
        search={filter?.search}
        csvProps={prepareExportProps()}
        csvloader={csvLoading}
        isCsvDownload={isCsvDownload}
        setIsCsvDownload={setIsCsvDownload}
        onCsvClick={() => onGetAllUserPerformance()}
        onColumnClick={() => setColumnsVisible(true)}
        onChange={(e: any) => {
          setFilter({
            ...filter,
            page: 1,
            limit: 10,
            isAdvance: false,
            search: e.target.value,
          });
        }}
        onSearchClick={() => {
         // onSearchData();
          setFilter({
            ...filter,
            page: 1,
            limit: 10,
            isAdvance: true,
          });
        }}
        onHide={onEmptySearch}
        filterOpen={filter.isAdvance}
      >
        <DatePicker
          name="startdate"
          label="Start Date"
          placeholder="Select Start Date"
          dateFormat="yyyy-MM-dd HH:mm:ss"
          value={data.startdate.val}
          startDate={data.startdate.val}
          endDate={data.enddate.val}
          maxDate={data.enddate.val || new Date()}
          onChange={(e: any) => handleChnage("startdate", e)}
          showTimeSelect
          selectsStart
          isInfo
        />
        <DatePicker
          name="enddate"
          label="End Date"
          placeholder="Select End Date"
          dateFormat="yyyy-MM-dd HH:mm:ss"
          value={data.enddate.val}
          startDate={data.startdate.val}
          endDate={data.enddate.val}
          minDate={data.startdate.val}
          maxDate={new Date()}
          onChange={(e: any) => handleChnage("enddate", e)}
          showTimeSelect
          selectsEnd
          isInfo
        />
        {/* <Select
          name="user_uuid"
          label="User"
          placeholder="Select User"
          removable
          isMulti
          value={data.user_uuid.val}
          options={userOptions}
          onChange={(e: any) => handleChnage("user_uuid", e)}
          isInfo
        /> */}
        <MultiSelect
          name="user_uuid"
          label="User"
          isInfo
          options={userOptions}
          onChange={(e: any) => handleChnage("user_uuid", e)}
          value={optionSelected}
          isSelectAll={true}
          menuPlacement={"bottom"}
        />
      </Head>
      <div className="mt-5">
        <div
          className={`${infoData
              ? "grid grid-cols-3 gap-4 tsm:grid-cols-1 tsm:gap-y-4 tsm:gap-x-0"
              : ""
            }`}
        >
          <div className="col-span-2">
            <Table
              managerName={managerName}
              isLoading={loading}
              columns={columns}
              data={userPerformance?.data?.length ? userPerformance?.data : []}
              page={filter.page}
              totalCount={userPerformance?.count || 0}
              limit={filter.limit}
              selectable={false}
              onPageClick={(page: number) => {
                setFilter({
                  ...filter,
                  page,
                });
              }}
              onLimitChange={(limit: number) => {
                setFilter({
                  ...filter,
                  page: 1,
                  limit,
                });
              }}
              onRefresh={() => setFilter({ ...filter })}
            />
          </div>
          <div className="col-span-1">
            <DispositionInformation
              isUserInfoID={infoData}
              setIsUserInfoID={setInfoData}
            />
          </div>
        </div>

        <UserPerformancePopup
          visible={columnsVisible}
          onToggle={() => {
            setColumnsVisible(!columnsVisible);
          }}
        />
      </div>
    </div>
  );
};

export default UserPerformance;
