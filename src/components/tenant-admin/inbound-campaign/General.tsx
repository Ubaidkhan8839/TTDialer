"use client";
import { useEffect, useLayoutEffect, useState } from "react";
import { useParams, usePathname } from "next/navigation";

// PROJECT IMPORT
import { useInbound } from "@/contexts/hooks/useInbound";
import { Input, Select, Switch } from "@/components/forms";
import { Icon, Loader } from "@/components/ui-components";
import {
  webFormOptionsGet,
  useWebFormOptions
} from "@/redux/slice/tenant-admin/webFormSlice";
import {
  outgoingOptionsGet,
  useOutgoingOptions,
} from "@/redux/slice/master-admin/outgoingSlice";
import { inboundSingleGet } from "@/redux/slice/tenant-admin/inboundSlice";
import { useAppDispatch } from "@/redux/hooks";
import {
  allowedCallQueueOptionsGet,
  callCenterCallQueueOptionsGet,
  callQueueOptionsGet,
  useAllowedCallQueueOptions,
  useCallQueueOptions,
} from "@/redux/slice/tenant-admin/callQueueSlice";
import {
  allowedIvrOptionsGet,
  useAllowedIvrOptions,
} from "@/redux/slice/tenant-admin/ivrSlice";
import {
  allowedRingOptionsGet,
  useAllowedRingOptions,
} from "@/redux/slice/tenant-admin/ringSlice";

import { callerIdOptions } from "@/config/options";
import { tenantDispositionOptionsGet, useTenantDispositionOptions } from "@/redux/slice/tenant-admin/tenantDispositionSlice";

const General = () => {
  const {
    values,
    touched,
    errors,
    setValues,
    setFieldValue,
    handleBlur,
    handleChange,
  } = useInbound();

  const dispatch = useAppDispatch();
  const { id } = useParams();
  const pathname = usePathname();
  let isPathname = pathname?.split("-")?.[0] === "/manager";

  const outgoingOptions = useOutgoingOptions();
  const callQueueOptions = useCallQueueOptions();
  const allowedRingGroupOptions = useAllowedRingOptions();
  const allowedCallQueueOptions = useAllowedCallQueueOptions();
  const allowedIvrOptions = useAllowedIvrOptions();
  const webFormOptions = useWebFormOptions();
  const dispositionOptions = useTenantDispositionOptions();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOptionalInfo, setIsOptionalInfo] = useState<boolean>(true);

  useLayoutEffect(() => {
    if (!id) return;
    onGetSingleInbound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    onGetOutgoingOptions();
    onGetIvrOptions();
    onGetAllowedCallQueueOptions();
    onGetCallQueueOptions();
    onGetRingGroupOptions();
    onGetWebFormOptions();
    onGetTennatDispositionOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetching outgoing-Options Options
  const onGetOutgoingOptions = async () => {
    try {
      await dispatch(outgoingOptionsGet());
    } catch (err) {
      console.error("Get DID Options Err =-=>", err);
    }
  };

  // Fetching IVR Options
  const onGetIvrOptions = async () => {
    try {
      await dispatch(allowedIvrOptionsGet()).unwrap();
    } catch (err) {
      console.error("Get IVR Options Err =-=>", err);
    }
  };

  // Fetching transfer Call Queue Options
  const onGetAllowedCallQueueOptions = async () => {
    try {
      await dispatch(allowedCallQueueOptionsGet()).unwrap();
    } catch (err) {
      console.error("Get Call Queue Options Err =-=>", err);
    }
  };

  // Fetching Call Queue Options
  const onGetCallQueueOptions = async () => {
    try {
      await dispatch(callCenterCallQueueOptionsGet()).unwrap();
    } catch (err) {
      console.error("Get Call Queue Options Err =-=>", err);
    }
  };

  // Fetching WebForm Options
  const onGetWebFormOptions = async () => {
    try {
      await dispatch(webFormOptionsGet()).unwrap();
    } catch (err) {
      console.error("Get WebForm Options Err =-=>", err);
    }
  };

  //  Fetching Disposition Options
  const onGetTennatDispositionOptions = () => {
    try {
      dispatch(tenantDispositionOptionsGet());
    } catch (err) {
      console.error("Get Disposition Options Err =-=>", err);
    }
  };

  // Fetching Ring Group Options
  const onGetRingGroupOptions = async () => {
    try {
      await dispatch(allowedRingOptionsGet()).unwrap();
    } catch (err) {
      console.error("Get Ring Group Options Err =-=>", err);
    }
  };

  // Fetching Single Inbound Data
  const onGetSingleInbound = async () => {
    setIsLoading(true);
    try {
      const res: any = await dispatch(inboundSingleGet(id)).unwrap();
      if (res?.statusCode === 200) {
        setValues({
          ...values,
          name: res?.data?.name,
          outgoing_rule_uuid: res?.data?.outgoing_rule_uuid,
          description: res?.data?.description,
          status: res?.data?.status,

          call_queue_uuid: res?.data?.call_queue_uuid || [],
          recording: res?.data?.recording || "0",
          number_masking: res?.data?.number_masking || "1",
          allow_ring_group_transfer: res?.data?.allow_ring_group_transfer || [],
          allow_call_queue_transfer: res?.data?.allow_call_queue_transfer || [],
          allow_ivr_transfer: res?.data?.allow_ivr_transfer || [],
          three_way_caller_id: res?.data?.three_way_caller_id || "0",
          custom_caller_id: res?.data?.custom_caller_id || "",
          webform_uuid: res?.data?.webform_uuid || [],
          wrap_up_disposition: res?.data?.wrap_up_disposition,
          wrap_up_time: res?.data?.wrap_up_time,
        });
        setIsLoading(false);
      }
    } catch (err) {
      setIsLoading(false);
      console.error("Get Single Inbound Err =-=>", err);
    }
  };

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <div className="pt-5 pb-10 gap-y-[30px] grid grid-cols-3 tsm:grid-cols-1 gap-x-4 px-4">
            <Input
              name="name"
              label={
                <>
                  Name <span className="text-red-500">*</span>
                </>
              }
              icon="UserOutline"
              placeholder="Enter Name"
              value={values.name}
              touched={touched}
              errors={errors}
              onChange={handleChange}
              onBlur={handleBlur}
              isInfo
            />
            <Select
              name="outgoing_rule_uuid"
              label={
                <>
                  Outgoing Rules <span className="text-red-500">*</span>
                </>
              }
              icon="OutgoingRules"
              placeholder="Select Outgoing Rules"
              removable
              options={outgoingOptions}
              value={values.outgoing_rule_uuid}
              touched={touched}
              errors={errors}
              onChange={(e: any) => {
                setFieldValue("outgoing_rule_uuid", e.target.value);
              }}
              onBlur={handleBlur}
              isInfo
            />
            <Input
              name="description"
              label="Description"
              icon="Description"
              placeholder="Enter Description"
              value={values.description}
              touched={touched}
              errors={errors}
              onChange={handleChange}
              onBlur={handleBlur}
              isInfo
            />
            <Switch
              className="pt-[2px]"
              label="Status"
              value={values.status}
              onClick={(value: string) => setFieldValue("status", value)}
            />
          </div>

          <div className="shadow-box mb-10">
            <div
              className={`${isOptionalInfo ? "text-primary bg-primary-v10" : ""
                } py-4 px-6 rounded-t-md flex justify-between items-center`}
            >
              <span className="text-sm font-bold">Advance Fields</span>
              <Icon
                name={isOptionalInfo ? "MinusCircleGreen" : "PlusCircle"}
                className="cursor-pointer"
                width={20}
                height={20}
                alt={isOptionalInfo ? "IconMinusCircle" : "IconPlusCircle"}
                onClick={() => setIsOptionalInfo(!isOptionalInfo)}
              />
            </div>
            <div
              className={`py-6 px-4 bd-white gap-y-[30px] grid grid-cols-3 tsm:grid-cols-1 gap-x-4 ${!isOptionalInfo ? "hidden" : ""
                }`}
            >
              <Select
                name="call_queue_uuid"
                isMulti
                isAdd
                createPath={
                  isPathname
                    ? "/manager-inbound-campaign/call-queue/create"
                    : "/tenant-inbound-campaign/call-queue/create"
                }
                icon="AllowedCallQueue"
                createName="Create Call Queue"
                label="Allowed Call Queue"
                placeholder="Select Allowed Call Queue"
                options={callQueueOptions}
                value={values.call_queue_uuid}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("call_queue_uuid", e);
                }}
                onBlur={handleBlur}
                isInfo
              />
              <Select
                name="allow_ring_group_transfer"
                isMulti
                isObjVal
                isAdd
                createPath={
                  isPathname
                    ? "/manager-inbound-campaign/ring-group/create"
                    : "/tenant-inbound-campaign/ring-group/create"
                }
                createName="Create Ring Group"
                icon="CallTransferRingGroup"
                label="Allowed Transfer Ring Group"
                placeholder="Select Allowed Transfer Ring Group"
                options={allowedRingGroupOptions}
                value={values.allow_ring_group_transfer}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("allow_ring_group_transfer", e);
                }}
                onBlur={handleBlur}
                isInfo
              />
              <Select
                name="allow_call_queue_transfer"
                isMulti
                isObjVal
                isAdd
                createPath={
                  isPathname
                    ? "/manager-inbound-campaign/call-queue/create"
                    : "/tenant-inbound-campaign/call-queue/create"
                }
                createName="Create Call Queue"
                icon="AllowedTranferCallQueue"
                label="Allowed Transfer Call Queue"
                placeholder="Select Allowed Transfer Call Queue"
                options={allowedCallQueueOptions}
                value={values.allow_call_queue_transfer}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("allow_call_queue_transfer", e);
                }}
                onBlur={handleBlur}
                isInfo
              />
              <Select
                name="allow_ivr_transfer"
                isMulti
                isObjVal
                isAdd
                createPath={
                  isPathname
                    ? "/manager-inbound-campaign/ivr/create"
                    : "/tenant-inbound-campaign/ivr/create"
                }
                createName="Create IVR"
                icon="AllowedTransferIVR"
                label="Allowed Transfer IVR"
                placeholder="Select Allowed Transfer IVR"
                options={allowedIvrOptions}
                value={values.allow_ivr_transfer}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("allow_ivr_transfer", e);
                }}
                onBlur={handleBlur}
                isInfo
              />
              <Switch
                className="pt-[2px]"
                switchButtonClass="py-1.5"
                label="Recording"
                value={values.recording}
                onClick={(value: string) => setFieldValue("recording", value)}
              />

              <Switch
                className="pt-[2px]"
                switchButtonClass="py-1.5"
                label="Number Masking"
                value={values.number_masking}
                onClick={(value: string) =>
                  setFieldValue("number_masking", value)
                }
              />
              <Select
                name="three_way_caller_id"
                label="3 Way Caller ID"
                icon="WayCallerID"
                placeholder="Select 3 Way Caller ID"
                removable
                options={callerIdOptions}
                value={values.three_way_caller_id}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("three_way_caller_id", e.target.value);
                }}
                onBlur={handleBlur}
                isInfo
              />
              <Select
                name="webform_uuid"
                isMulti
                isObjVal
                isAdd
                createPath={
                  isPathname
                    ? "/manager-webform/create"
                    : "/tenant-webform/create"
                }
                icon="Webform"
                createName="Create Webform"
                label="Web Form"
                placeholder="Select webform"
                options={webFormOptions}
                value={values.webform_uuid}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("webform_uuid", e);
                }}
                onBlur={handleBlur}
                isInfo
              />

              {values?.three_way_caller_id === "2" ? (
                <>
                  <Input
                    name="custom_caller_id"
                    label="Custom Caller Id"
                    placeholder="Enter Custom Caller Id"
                    value={values.custom_caller_id}
                    touched={touched}
                    errors={errors}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    isInfo
                  />
                </>
              ) : null}

              <Input
                type="number"
                name="wrap_up_time"
                icon="WrapUpTime"
                label="Wrap Up Time"
                placeholder="Enter Wrap Up Time"
                value={values.wrap_up_time}
                touched={touched}
                errors={errors}
                onChange={handleChange}
                onBlur={handleBlur}
                isInfo
              />
              <Select
                name="wrap_up_disposition"
                label="Wrap Up Disposition"
                placeholder="Select Wrap Up Disposition"
                icon="CallGray"
                options={dispositionOptions}
                value={values.wrap_up_disposition}
                touched={touched}
                errors={errors}
                onChange={(e: any) => {
                  setFieldValue("wrap_up_disposition", e.target.value);
                }}
                onBlur={handleBlur}
                isInfo
              />
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default General;
