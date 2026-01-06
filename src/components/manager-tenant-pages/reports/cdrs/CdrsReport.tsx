"use client";
import { useEffect, useLayoutEffect, useState } from "react";

// PROJECT IMPORT
import {
    ivrGroupListGet,
    cdrsArchiveListGet,
    tenantCdrsAllGet,
    tenantCdrsAllSearch,
    tenantCdrsGet,
    tenantCdrsSearch,
    useTenantAllCdrs,
    useTenantCdrs,
    useTenantIvrGroupOptions,
    useTenantCdrsArchiveOptions,
} from "@/redux/slice/tenant-admin/tenantCdrsSlice";
import { Danger } from "@/redux/services/toasterServices";
import { useAppDispatch } from "@/redux/hooks";
import { InputSelect, Select } from "@/components/forms";
import { DatePicker } from "@/components/pickers";
import { Head, Table } from "@/components/ui-components";
import { convertUtcToIst, formatDate } from "@/helperFunctions";
import { SEARCH_ERROR_MESSAGE } from "@/config/constant";

// THIRD-PARTY IMPORT
import { useDebouncedCallback } from "use-debounce";

// TYPES IMPORT
import { TenantCdrsFilterTypes } from "@/types/advancedFilterTypes";
import { FilterTypes } from "@/types/filterTypes";
import { ColumnsType } from "@/types/tableTypes";
import { ManagerPageTypes } from "@/types/formTypes";

// OPTIONS IMPORT
import {
    advanceSearchOptions,
    callModeOptions,
    callTypeOptions,
    directionOptions,
    dispositionOptions,
} from "@/config/options";
import {
    useUserOptions,
    userOptionsGet,
} from "@/redux/slice/tenant-admin/userSlice";
import { dispositionOptionsGet, dispositionSingleGet, useDispositionOptions } from "@/redux/slice/master-admin/dispositionSlice";
import moment from "moment";
import { campaignOptionsGet, useCampaignOptions } from "@/redux/slice/tenant-admin/campaignReportSlice";

// NAME STATE
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
const initialValues: TenantCdrsFilterTypes = {
    callstart: {
        key: "callstart",
        val: startOfToday,
        dropdown: "4",
    },
    callend: {
        key: "callend",
        val: endOfToday,
        dropdown: "4",
    },
    collection_name_for_display: { key: "collection_name_for_display|4", val: "", dropdown: "4" },
    caller_id_name: { key: "caller_id_name|1", val: "", dropdown: "1" },
    caller_id_number: { key: "caller_id_number|1", val: "", dropdown: "1" },
    destination_number: { key: "destination_number|1", val: "", dropdown: "1" },
    billsecond: { key: "billsecond|1", val: "", dropdown: "1" },
    disposition: { key: "disposition|4", val: "", dropdown: "4" },
    call_mode: { key: "call_mode|4", val: "", dropdown: "4" },
    direction: { key: "direction|4", val: "", dropdown: "4" },
    call_type: { key: "call_type|4", val: "", dropdown: "4" },
    user_uuid: { key: "user_uuid|4", val: "", dropdown: "4" },
    ivr_group: { key: "ivr_group|4", val: "", dropdown: "4" },
    campaign_uuid: { key: "campaign_uuid|4", val: [], dropdown: "" },
};

// DATA
// const headers: any = [
//     { label: "Date", key: "converted_date" },
//     { label: "Caller Id Name", key: "caller_id_name" },
//     { label: "Caller Id Number", key: "caller_id_number" },
//     { label: "Phone Number", key: "destination_number" },
//     { label: "User", key: "username" },
//     { label: "Duration", key: "billsecond" },
//     { label: "Hangup Cause", key: "hangup_cause" },
//     // { label: "Hangup Cause", key: "disposition" },
//     { label: "Call Mode", key: "call_mode" },
//     { label: "Direction", key: "direction" },
//     { label: "Call Type", key: "call_type" },
// ];
const headers = [
    { label: "Start Date", key: "callstart" },
    { label: "End Date", key: "callend" },
    { label: "Caller Id Number", key: "caller_id_number" },
    { label: "Phone Number", key: "destination_number" },
    { label: "User", key: "username" },
    { label: "Duration", key: "total_duration" },
    { label: "Answer Time", key: "billsecond" },
    { label: "Hold Time", key: "hold_time" },
    { label: "Waiting Time", key: "waiting_time" },
    { label: "Ringing Time", key: "ringing_time" },
    { label: "Campaign", key: "campaign_name" },
    { label: "Dial Method", key: "dial_method_label" },
    { label: "Hangup Cause 0", key: "hangup_cause_0" },
    { label: "Hangup Cause 1", key: "hangup_cause_1" },
    { label: "Hangup Cause 2", key: "hangup_cause_2" },
    { label: "Direction", key: "direction" },
    { label: "Comment", key: "comment" },
];


const CdrsReport = (props: ManagerPageTypes) => {
    const { managerName = null, name = null } = props;
    const dispatch = useAppDispatch();
    const cdrs = useTenantCdrs();
    const allCdrs = useTenantAllCdrs();
    console.log("DEBUGDEBUGDEBUG", allCdrs);

    const userOptions = useUserOptions();
    const allDispositions = useDispositionOptions()
    let campaignOptions = useCampaignOptions();
    console.log("aads", allDispositions);

    const ivrGroupOptions = useTenantIvrGroupOptions();

    const cdrsArchiveOptions = useTenantCdrsArchiveOptions();
    const [cdrsValues, setCdrsValues] = useState<any>({
        quarter_collection_name: "",
        quarter_selected: "no",
    })


    const [filter, setFilter] = useState<FilterTypes>({
        page: 1,
        limit: 10,
        search: "",
        isAdvance: false,
    });
    const [loading, setLoading] = useState<boolean>(true);
    const [csvLoading, setCsvLoading] = useState<boolean>(false);
    const [isCsvDownload, setIsCsvDownload] = useState<boolean>(false);
    const [data, setData] = useState<any>(initialValues);


    //   const secondsToHMS = (value: any) => {
    //     console.log("seconds", value)
    //     // null / undefined / empty
    //     if (value === null || value === undefined || value === "") {
    //         return "00:00:00";
    //     }

    //     // convert string-number → number
    //     const seconds = Number(value);

    //     if (isNaN(seconds) || seconds < 0) {
    //         return "00:00:00";
    //     }

    //     const h = Math.floor(seconds / 3600);
    //     const m = Math.floor((seconds % 3600) / 60);
    //     const s = seconds % 60;

    //     return `${h.toString().padStart(2, "0")}:${m
    //         .toString()
    //         .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    // };

    // const normalizeDuration = (value: any) => {
    //     if (!value && value !== 0) return "00:00:00";

    //     if (typeof value === "string" && value.includes(":")) return value;

    //     const seconds = Number(value);
    //     if (isNaN(seconds)) return "00:00:00";

    //     return moment.utc(seconds * 1000).format("HH:mm:ss");
    // };
     const formatSecondsToTime = (value: any) => {
  if (value === null || value === undefined || value === "") return "00:00:00";
  if (typeof value === "string" && value.includes(":")) return value;

  const seconds = Number(value);
  if (isNaN(seconds) || seconds < 0) return "00:00:00";

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return `${h.toString().padStart(2, "0")}:${m
    .toString()
    .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
};

    const getDialMethodLabel = (method: string | number) => {
        switch (method) {
            case "0":
                return "Manual Dial";
            case "1":
                return "Auto Dial";
            case "2":
                return "Preview Dial";
            case "3":
                return "Predictive Dial";
            default:
                return "";
        }
    };

    const columns: ColumnsType[] = [
        // {
        //     name: "callstart",
        //     title: "Start Date",
        //     sortable: true,
        //     action: (row: any) => {
        //         // if (row.total_duration === "0") {
        //         //     return moment
        //         //         .utc(row.callstart)
        //         //         .utcOffset(330)
        //         //         .format("YYYY-MM-DD HH:mm:ss");
        //         //     //    return convertUtcToIst(row.callstart);
        //         // } else {
        //         //     return moment
        //         //         .utc(row.callstart)
        //         //         .subtract(330, "minutes")
        //         //         .format("YYYY-MM-DD HH:mm:ss");
        //         // }
        //         if (filter.isAdvance) {
        //             return convertUtcToIst(row.callstart);
        //         }
        //         return row.callstart;
        //     },
        // },
         {
            name: "callstart",
            title: "Start Date",
            sortable: true,
            action: (row: any) => {
                if (filter.isAdvance) {
                    return convertUtcToIst(row.callstart);
                }
                return row.callstart;
            },
        },
        {
            name: "callend",
            title: "End Date",
            sortable: true,
            action: (row: any) => {
                if (row?.dial_method == "1") {
                    return row?.callend
                }
                else {
                    return row?.callend;
                }
            }
        },
        // {
        //     name: "callend",
        //     title: "End Date",
        //     sortable: true,
        //     action: (row: any) => {
        //         if (row?.dial_method == "1") {
        //             return convertUtcToIst(row?.callend)
        //         }
        //         else {
        //             return row?.callend;
        //         }
        //     }
        // },
        {
            name: "caller_id_number",
            title: "Caller Id Number",
            sortable: true,
        },
        {
            name: "destination_number",
            title: "Phone Number",
            sortable: true,
        },
        {
            name: "username",
            title: "User",
            sortable: true,
        },
        {
            name: "total_duration",
            title: "Duration",
            sortable: true,
           action: (row: any) => formatSecondsToTime(row.total_duration)
        },
        {
            name: "billsecond",
            title: "Answer Time",
            sortable: true,
           action: (row: any) => formatSecondsToTime(row.billsecond)
        },
        {
            name: "hold_time",
            title: "Hold Time",
            sortable: true,
            action: (row: any) => formatSecondsToTime(row.hold_time)
        },
        {
            name: "waiting_time",
            title: "Waiting Time",
            sortable: true,
           action: (row: any) => formatSecondsToTime(row.wait_time)
        },
        {
            name: "ringing_time",
            title: "Ringing Time",
            sortable: true,
            action: (row: any) => formatSecondsToTime(row.ringing_time)
        },
        {
            name: "campaign_uuid",
            title: "Campaign",
            sortable: true,
            action: (row: any) => {
                // Helper to safely get the first campaign name
                const getFirstName = (campaigns?: any) =>
                    campaigns?.length > 0 ? campaigns[0]?.name || "" : "";

                if (row?.outbound_campaign?.length > 0) {
                    return getFirstName(row.outbound_campaign);
                }

                if (row?.inbound_campaign?.length > 0) {
                    return getFirstName(row.inbound_campaign);
                }

                if (row?.blended_campaign?.length > 0) {
                    return getFirstName(row.blended_campaign);
                }

                return ""; // Fallback if none exist
            }

        },
        {
            name: "dial_method",
            title: "Dial Method",
            sortable: true,
            action: (row: any) => {
                return getDialMethodLabel(row.dial_method);
            }

        },
        // {
        //     name: "call_mode_name",
        //     title: "Call Mode",
        //     sortable: true,
        // },
        // Table column now PURE
        {
            name: "hangup_cause",
            title: "Hangup Cause 0",
            sortable: true,
        action: (row: any) => {
          const hierarchyNames = row?.hangup_cause
            ? getDispositionHierarchyNames(
                row?.hangup_cause,
                allDispositions,
                ""
              )
            : [];
          return hierarchyNames.length == 1
            ? hierarchyNames[0]
            : hierarchyNames.length == 2
            ? hierarchyNames[1]
            : hierarchyNames[2];
        },
        },
        {
            name: "hangup_cause",
            title: "Hangup Cause 1",
            sortable: true,
        action: (row: any) => {
          const hierarchyNames = row?.hangup_cause
            ? getDispositionHierarchyNames(
                row?.hangup_cause,
                allDispositions,
                ""
              )
            : [];
          return hierarchyNames.length == 1
            ? ""
            : hierarchyNames.length == 2
            ? hierarchyNames[0]
            : hierarchyNames[1];
        },        
        },
        {
            name: "hangup_cause",
            title: "Hangup Cause 2",
            sortable: true,
        action: (row: any) => {
          const hierarchyNames = row?.hangup_cause
            ? getDispositionHierarchyNames(
                row?.hangup_cause,
                allDispositions,
                ""
              )
            : [];
          return hierarchyNames.length == 1
            ? ""
            : hierarchyNames.length == 2
            ? ""
            : hierarchyNames[0];
        },

        },
        {
            name: "direction",
            title: "Direction",
            sortable: true,
        },
        {
            name: "custom_callid",
            title: "Comment",
            sortable: true,
            action: (row: any) => {
                return row?.notes.length > 0 ? row?.notes[0]?.comment : "";
            }
        },
        // {
        //     name: "ivr_group_name",
        //     title: "IVR Group",
        //     sortable: true,
        // },
        // {
        //     name: "call_type",
        //     title: "Call Type",
        //     sortable: true,
        // },
        //{
        //    name: "name",
        //    title: "Telecom Circle",
        //    sortable: true,
        //},
    ];

    const [frontendHangupFilters, setFrontendHangupFilters] = useState<any>({
        hangup_cause: "",
        hangup_cause_1: "",
        hangup_cause_2: "",
    });

    // Fetching User Options
    const onGetUserOptions = async () => {
        try {
            await dispatch(userOptionsGet());
        } catch (err) {
            console.error("Get User Options Err =-=>", err);
        }
    };

    const onGetCampaignOptions = async () => {
        try {
            await dispatch(campaignOptionsGet()).unwrap();
        } catch (err) {
            console.error("Get campaign Options Err =-=>", err);
        }
    };

    useEffect(() => {
        onGetIvrGroupOptions();
        onGetUserOptions();
        onGetCdrsArchiveOptions();
        onGetCampaignOptions()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [fetched, setFetched] = useState(false);

    useEffect(() => {
        if (fetched) return; // prevent duplicate API hit in dev strict mode

        const allDispositionList = async () => {
            await dispatch(dispositionOptionsGet());
        };
        allDispositionList();
        setFetched(true);
    }, [fetched]);


    // Memoize dispositions to prevent re-fetch
    const findDispositionByUUID: any = (uuid: any, dispositions: any) => {
        for (const dispo of dispositions) {
            if ((dispo.disposition_uuid === uuid) || (dispo.value === uuid)) return dispo;
            if (dispo.children?.length) {
                const found = findDispositionByUUID(uuid, dispo.children);
                if (found) return found;
            }
        }
        return null;
    };

    const getDispositionHierarchyNames = (uuid: any, dispositions: any, type: any) => {
        const names = [];
        let current = findDispositionByUUID(uuid, dispositions);

        while (current) {
            names.push(type == "uuid" ? current.value || current.disposition_uuid : current.name || current.label);
            if (!current.parent_disposition) break;
            current = findDispositionByUUID(current.parent_disposition, dispositions);
        }

        return names;
    };

    const [selectedDispositions, setSelectedDispositions] = useState<any[]>([]);
    const [filteredRows, setFilteredRows] = useState<any[]>([]);

    const handleDispositionChange = (level: number, value: string) => {
        const updatedSelections = [...selectedDispositions];
        updatedSelections[level] = value;
        updatedSelections.splice(level + 1);
        setSelectedDispositions(updatedSelections);

        // frontend filters
        if (level === 0) setFrontendHangupFilters((prev: any) => ({ ...prev, hangup_cause: value }));
        if (level === 1) setFrontendHangupFilters((prev: any) => ({ ...prev, hangup_cause_1: value }));
        if (level === 2) setFrontendHangupFilters((prev: any) => ({ ...prev, hangup_cause_2: value }));

        // still keep updating your data if needed
        handleChnage(level == 0 ? `hangup_cause` : `hangup_cause_${level}`, value);
    };

    const renderDispositionDropdowns = () => {
        const dropdowns = [];
        let currentOptions = allDispositions;

        for (let level = 0; level <= selectedDispositions.length; level++) {
            if (!currentOptions || currentOptions.length === 0) break;

            dropdowns.push(
                <Select
                    key={`hangup-cause-${level}`}
                    name={level == 0 ? `hangup_cause` : `hangup_cause_${level}`}
                    label={`Level ${level} Hangup Cause`}
                    placeholder={`Select Level ${level} Hangup Cause`}
                    removable
                    value={selectedDispositions[level] || ""}
                    options={currentOptions.map((d: any) => ({
                        label: d.name || d.label,
                        value: d.disposition_uuid || d.value,
                    }))}
                    onChange={(e: any) => handleDispositionChange(level, e.target.value)}
                    isInfo
                />
            );

            const selectedVal = selectedDispositions[level];
            if (!selectedVal) break;

            const selectedItem: any = currentOptions.find(
                (d: any) => d.disposition_uuid || d.value === selectedVal
            );
            currentOptions = selectedItem?.children || [];
        }

        return dropdowns;
    };

    // Fetching IVR group Options
    const onGetIvrGroupOptions = async () => {
        try {
            await dispatch(ivrGroupListGet());
        } catch (err) {
            console.error("Get User Options Err =-=>", err);
        }
    };


    // Fetching CDRS Archive Options
    const onGetCdrsArchiveOptions = async () => {
        try {
            await dispatch(cdrsArchiveListGet());
        } catch (err) {
            console.error("Get Cdrs Archive Options Err =-=>", err);
        }
    };

    useLayoutEffect(() => {
        if (filter?.isAdvance) {
            onSearchData();
        } else {
            onGetData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]);

    const cdrsCsvData = allCdrs?.data?.map((row: any) => {
        const campaign_name =
            row.outbound_campaign?.[0]?.name ||
            row.inbound_campaign?.[0]?.name ||
            row.blended_campaign?.[0]?.name ||
            "";

        const dial_method_label = getDialMethodLabel(row.dial_method);

        const hierarchyNames = getDispositionHierarchyNames(row.hangup_cause, allDispositions, "");
        const hangup_cause_0 = hierarchyNames[2] || hierarchyNames[1] || hierarchyNames[0] || "";
        const hangup_cause_1 = hierarchyNames.length >= 2 ? hierarchyNames[hierarchyNames.length - 2] : "";
        const hangup_cause_2 = hierarchyNames.length >= 3 ? hierarchyNames[0] : "";

        return {
            ...row,
            campaign_name,
            dial_method_label,
            hangup_cause_0,
            hangup_cause_1,
            hangup_cause_2,
            comment: row?.notes?.[0]?.comment || "",
        };
    });



    // Preapring Data for Export File
    const prepareExportProps = () => {
        return {
            headers,
            data: cdrsCsvData,   // not "cdrsCsvData"
            filename: "CDRs.csv",
        };
    };


    // Fetching CDRS Data
    const onGetData = useDebouncedCallback(async () => {
        setLoading(true);
        try {
            const params = { ...filter };
            delete params["isAdvance"];
            await dispatch(tenantCdrsGet(params)).unwrap();
            setLoading(false);
        } catch (err) {
            setLoading(false);
            console.error("Get CDRS Err =-=>", err);
        }
    }, 500);

    const onGetAllCdrs = async () => {
        setCsvLoading(true);
        try {
            if (filter?.isAdvance) {
                const payload = {
                    [data["callstart"]["key"]]: formatDate(data["callstart"]["val"], true),
                    [data["callend"]["key"]]: formatDate(data["callend"]["val"], true),
                    [data["caller_id_name"]["key"]]: data["caller_id_name"]["val"],
                    [data["caller_id_number"]["key"]]: data["caller_id_number"]["val"],
                    [data["destination_number"]["key"]]: data["destination_number"]["val"],
                    [data["billsecond"]["key"]]: data["billsecond"]["val"],
                    [data["call_mode"]["key"]]: data["call_mode"]["val"],
                    [data["disposition"]["key"]]: data["disposition"]["val"],
                    [data["direction"]["key"]]: data["direction"]["val"],
                    [data["call_type"]["key"]]: data["call_type"]["val"],
                    [data["user_uuid"]["key"]]: data["user_uuid"]["val"],
                    [data["ivr_group"]["key"]]: data["ivr_group"]["val"],
                    [data["collection_name_for_display"]["key"]]: data["collection_name_for_display"]["val"],
                    [data["campaign_uuid"]["key"]]: data["campaign_uuid"]["val"],
                    page: filter?.page,
                    limit: cdrs?.count || 0,
                };
                Object.entries(payload)?.forEach(([key, val]: any) => {
                  if (
                    val == null ||
                    val === "" ||
                    (Array.isArray(val) && val.length === 0)
                  ) {
                    delete payload[key];
                  }
                });
                await dispatch(tenantCdrsAllSearch(payload)).unwrap();
                setCsvLoading(false);
                setIsCsvDownload(true);
            } else {
                const params = { ...filter };
                params["limit"] = cdrs?.count || 0;
                delete params["isAdvance"];
                await dispatch(tenantCdrsAllGet(params)).unwrap();
                setCsvLoading(false);
                setIsCsvDownload(true);
            }
        } catch (err) {
            console.error("Get All CDRS Err =-=>", err);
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

    // Advance Search - Trigger when right side Select value change
    const handleSelect = (key: string, val: string) => {
        setData({
            ...data,
            [key]: { ...data[key], key: `${key}|${val}`, dropdown: val },
        });
    };

    // Advance Search - Searching Data API call
    const onSearchData = async () => {
        const hasBackendFields =
            data["collection_name_for_display"]["val"] ||
            data["callstart"]["val"] ||
            data["callend"]["val"] ||
            data["caller_id_name"]["val"] ||
            data["caller_id_number"]["val"] ||
            data["destination_number"]["val"] ||
            data["billsecond"]["val"] ||
            data["call_mode"]["val"] ||
            data["direction"]["val"] ||
            data["call_type"]["val"] ||
            data["user_uuid"]["val"] ||
            data["ivr_group"]["val"] ||
            data["campaign_uuid"]["val"]?.length > 0;

        const hasFrontendHangupFields =
            frontendHangupFilters.hangup_cause ||
            frontendHangupFilters.hangup_cause_1 ||
            frontendHangupFilters.hangup_cause_2;

        // ❌ If no filters at all
        if (!hasBackendFields && !hasFrontendHangupFields) {
            Danger(SEARCH_ERROR_MESSAGE);
            return false;
        }

        setLoading(true);
        try {
            let result: any = null;

            // 🔥 Call backend only if backend filters exist
            if (hasBackendFields) {
                const payload: any = {
                    [data["callstart"]["key"]]: formatDate(data["callstart"]["val"], true),
                    [data["callend"]["key"]]: formatDate(data["callend"]["val"], true),
                    [data["caller_id_name"]["key"]]: data["caller_id_name"]["val"],
                    [data["caller_id_number"]["key"]]: data["caller_id_number"]["val"],
                    [data["destination_number"]["key"]]: data["destination_number"]["val"],
                    [data["billsecond"]["key"]]: data["billsecond"]["val"],
                    [data["call_mode"]["key"]]: data["call_mode"]["val"],
                    [data["direction"]["key"]]: data["direction"]["val"],
                    [data["call_type"]["key"]]: data["call_type"]["val"],
                    [data["user_uuid"]["key"]]: data["user_uuid"]["val"],
                    [data["ivr_group"]["key"]]: data["ivr_group"]["val"],
                    [data["collection_name_for_display"]["key"]]: data["collection_name_for_display"]["val"],
                    [data["campaign_uuid"]["key"]]: data["campaign_uuid"]["val"],
                    page: filter?.page,
                    limit: filter?.limit,
                    quarter_collection_name: cdrsValues?.quarter_collection_name || "",
                    quarter_selected: cdrsValues?.quarter_selected || "",
                };

                Object.entries(payload).forEach(([key, val]: any) => {
                  if (
                    val == null ||
                    val === "" ||
                    (Array.isArray(val) && val.length === 0)
                  ) {
                    delete payload[key];
                  }
                });

                result = await dispatch(tenantCdrsSearch(payload)).unwrap();
            }

            // ✅ Frontend filtering for hangup cause
            let rows = result?.data || [];
            // console.log("aldshhasdbad", hasFrontendHangupFields);
            // console.log("aldnnnnnnnnnnnnnnnnnnn", rows);
            if (hasFrontendHangupFields) {
                rows = rows.filter((row: any) => {
                    const hierarchyNames = getDispositionHierarchyNames(
                        row?.hangup_cause,
                        allDispositions, "uuid"
                    );

                    const level0 = hierarchyNames[hierarchyNames.length - 1] || "";
                    const level1 = hierarchyNames[hierarchyNames.length - 2] || "";
                    const level2 = hierarchyNames[hierarchyNames.length - 3] || "";

                    if (frontendHangupFilters.hangup_cause &&
                        frontendHangupFilters.hangup_cause !== level0 &&
                        frontendHangupFilters.hangup_cause !== row.hangup_cause) {
                        return false;
                    }
                    if (frontendHangupFilters.hangup_cause_1 &&
                        frontendHangupFilters.hangup_cause_1 !== level1) {
                        return false;
                    }
                    if (frontendHangupFilters.hangup_cause_2 &&
                        frontendHangupFilters.hangup_cause_2 !== level2) {
                        return false;
                    }
                    return true;
                });
            }

            // 👇 Store filtered rows in local state (instead of Table using cdrs.data directly)
            setFilteredRows(rows);

            setLoading(false);
        } catch (e: any) {
            setLoading(false);
            console.error("Search data Err --->", e.message);
        }
    };
    // console.log("aldshhasdbad", cdrs.data);


    // Advance Search Fields Empty & Fetching CDRS Data
    const onEmptySearch = () => {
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
                search={filter?.search}
                csvProps={prepareExportProps()}
                csvloader={csvLoading}
                isCsvDownload={isCsvDownload}
                setIsCsvDownload={setIsCsvDownload}
                onCsvClick={() => onGetAllCdrs()}
                onChange={(e: any) => {
                    setFilter({
                        ...filter,
                        page: 1,
                        limit: 10,
                        search: e.target.value,
                        isAdvance: false,
                    });
                }}
                onSearchClick={() => {
                    setFilter({
                        ...filter,
                        page: 1,
                        limit: 10,
                        isAdvance: true,
                    });
                }}
                onHide={onEmptySearch}
            >
                {/* <Select
                    name="collection_name_for_display"
                    label="CDRS Archive"
                    placeholder="Select CDRS Archive"
                    removable
                    value={data.collection_name_for_display.val}
                    options={cdrsArchiveOptions}
                    onChange={(e: any) => {
                        console.log(e, '22');
                        handleChnage("collection_name_for_display", e.value)
                        if (e && e.name) {
                            setCdrsValues({
                                ...cdrsValues,
                                quarter_collection_name: e.name,
                                quarter_selected: "yes"
                            })
                        }
                        else {
                            setCdrsValues({
                                ...cdrsValues,
                                quarter_collection_name: "",
                                quarter_selected: "no"
                            })
                        }
                    }
                    }
                    isInfo
                    isManual
                /> */}

                <DatePicker
                    name="callstart"
                    label="Start Date"
                    placeholder="Enter Start Date"
                    dateFormat="yyyy-MM-dd HH:mm:ss"
                    value={data.callstart.val}
                    startDate={data.callstart.val}
                    endDate={data.callend.val}
                    maxDate={data.callend.val || new Date()}
                    onChange={(e: any) => handleChnage("callstart", e)}
                    showTimeSelect
                    selectsStart
                    isInfo
                />
                <DatePicker
                    name="callend"
                    label="End Date"
                    placeholder="Enter End Date"
                    dateFormat="yyyy-MM-dd HH:mm:ss"
                    value={data.callend.val}
                    startDate={data.callstart.val}
                    endDate={data.callend.val}
                    minDate={data.callstart.val}
                    maxDate={new Date()}
                    onChange={(e: any) => handleChnage("callend", e)}
                    showTimeSelect
                    selectsEnd
                    isInfo
                />
                <InputSelect
                    name="caller_id_name"
                    label="Caller Id Name"
                    placeholder="Select Caller Id Name"
                    value={data.caller_id_name.val}
                    dropdownValue={data.caller_id_name.dropdown}
                    options={advanceSearchOptions}
                    onChange={(e: any) => handleChnage("caller_id_name", e.target.value)}
                    onDropdownChange={(e: any) =>
                        handleSelect("caller_id_name", e.target.value)
                    }
                    isInfo
                />
                <InputSelect
                    name="caller_id_number"
                    label="Caller Id Number"
                    placeholder="Select Caller Id Number"
                    value={data.caller_id_number.val}
                    dropdownValue={data.caller_id_number.dropdown}
                    options={advanceSearchOptions}
                    onChange={(e: any) =>
                        handleChnage("caller_id_number", e.target.value)
                    }
                    onDropdownChange={(e: any) =>
                        handleSelect("caller_id_number", e.target.value)
                    }
                    isInfo
                />
                <InputSelect
                    type="number"
                    name="destination_number"
                    label="Phone Number"
                    placeholder="Select Phone Number"
                    value={data.destination_number.val}
                    dropdownValue={data.destination_number.dropdown}
                    options={advanceSearchOptions}
                    onChange={(e: any) =>
                        handleChnage("destination_number", e.target.value)
                    }
                    onDropdownChange={(e: any) =>
                        handleSelect("destination_number", e.target.value)
                    }
                    isInfo
                />
                <Select
                    name="user_uuid"
                    label="User"
                    placeholder="Select User"
                    removable
                    value={data.user_uuid.val}
                    options={userOptions}
                    onChange={(e: any) => handleChnage("user_uuid", e.target.value)}
                    isInfo
                />
                <Select
                    name="ivr_group"
                    label="IVR Group"
                    placeholder="Select Ivr Group"
                    removable
                    value={data.ivr_group.val}
                    options={ivrGroupOptions}
                    onChange={(e: any) => handleChnage("ivr_group", e.target.value)}
                    isInfo
                    isGroup
                /> 
                <InputSelect
                    name="billsecond"
                    label="Duration"
                    placeholder="Select Duration"
                    value={data.billsecond.val}
                    dropdownValue={data.billsecond.dropdown}
                    options={advanceSearchOptions}
                    onChange={(e: any) => handleChnage("billsecond", e.target.value)}
                    onDropdownChange={(e: any) =>
                        handleSelect("billsecond", e.target.value)
                    }
                    isInfo
                />
                {/* <Select
                    name="call_mode"
                    label="Call Mode"
                    placeholder="Select call mode"
                    value={data.call_mode.val}
                    options={callModeOptions}
                    onChange={(e: any) => handleChnage("call_mode", e.target.value)}
                    isInfo
                /> */}
                {/* <Select
                    name="disposition"
                    label="Hangup Cause"
                    placeholder="Select Hangup Cause"
                    removable
                    value={data.disposition.val}
                    options={dispositionOptions}
                    onChange={(e: any) => handleChnage("disposition", e.target.value)}
                    isInfo
                /> */}
                {renderDispositionDropdowns()}
                <Select
                    name="direction"
                    label="Direction"
                    placeholder="Select Direction"
                    removable
                    value={data.direction.val}
                    options={directionOptions}
                    onChange={(e: any) => handleChnage("direction", e.target.value)}
                    isInfo
                />
                <Select
                    name="campaign_uuid"
                    label="Campaign Options"
                    icon="Group"
                    placeholder="Select Campaign"
                    options={campaignOptions}
                    value={data.campaign_uuid.val || []}
                    onChange={(e: any) => {
                        handleChnage("campaign_uuid", e);
                    }}
                    isInfo
                    isGroup
                    isMulti                                 
                />

                {/* <Select
                    name="call_type"
                    label="Call Type"
                    placeholder="Select Call Type"
                    removable
                    value={data.call_type.val}
                    options={callTypeOptions}
                    onChange={(e: any) => handleChnage("call_type", e.target.value)}
                    isInfo
                /> */}
            </Head>
            <div className="mt-5">
                <Table
                    managerName={managerName}
                    isLoading={loading}
                    columns={columns}
                    data={filter.isAdvance ? filteredRows : cdrs.data || []}
                    // data={cdrs?.data?.length ? cdrs.data : []}
                    page={filter.page}
                    totalCount={cdrs?.count || 0}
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
        </div>
    );
};

export default CdrsReport;
