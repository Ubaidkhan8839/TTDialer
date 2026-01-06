"use client";
import { useLayoutEffect, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

import { useFormik } from "formik";
import * as Yup from "yup";

// PROJECTS IMPORT
import {
  msgChannelsGet,
  msgChannelSearch,
  msgChannelCreate,
  msgChannelUpdate,
  useMsgChannel,
  useSingleMsgChannel,
  updateSingleChannelData,
} from "@/redux/slice/tenant-admin/messagingChannelSlice";

// OPTIONS IMPORT
import {
  msgChannelTypeOptions,
  msgChannelProviderOptions,
} from "@/config/options";

import { useAuth } from "@/contexts/hooks/useAuth";
import { useAppDispatch } from "@/redux/hooks";
import { Danger, Success } from "@/redux/services/toasterServices";
import { CardForm } from "@/components/ui-components";
import { Input, Select, Switch } from "@/components/forms";

import { ManagerNameTypes } from "@/types/formTypes";
import Cookies from "js-cookie";

// TYPES IMPORT
import { InitialValueType } from "@/types/tenant-admin/channelTypes";

const initialCustomMetaValues = {
  token: "",
  //webhook_url: "",
  whatsapp_business_account_id: "",
  phone_number_id: "",
  from_number: "",
};

const CreateEditMessagingChannelForm = (props: ManagerNameTypes) => {
  const { managerName = "" } = props;
  const { id } = useParams();
  const { user } = useAuth();

  const router = useRouter();
  const dispatch = useAppDispatch();
  const channelData = useSingleMsgChannel();
  const channels = useMsgChannel();
  const cookie = Cookies.get("user");
  // console.log(cookie);
  const userTenantData = JSON.parse(cookie ? cookie : "{}");

  const [loading, setLoading] = useState<boolean>(false);
  const [customMetaData, setCustomMetaData] = useState<any>(
    initialCustomMetaValues
  );

  const initialValues: InitialValueType = {
    name: "",
    user_uuid: "",
    type: "",
    provider: "",
    status: "0",
  };

  const validationSchema = Yup.object<InitialValueType>({
    name: Yup.string().required("Please Enter Channel Name"),
    type: Yup.string().required("Please Select Type"),
    provider: Yup.string().required("Please Select Provider"),
  });

  // Trigger When - Add New Extension Row Vlaue Change
  const customDataChange = (key: string, val: any) => {
    setCustomMetaData({
      ...customMetaData,
      [key]: val,
    });
  };

  // Create or Update Channel
  const onSubmit = (values: any) => {
    const payload = { ...values };
    payload["tenant_uuid"] = user?.tenant_detail?.uuid;
    payload["customFields"] = customMetaData;
    if (id) {
      onUpdateChannel(payload);
    } else {
      onCreateChannel(payload);
    }
  };

  const {
    values,
    touched,
    errors,
    handleBlur,
    handleChange,
    handleSubmit,
    setValues,
    setFieldValue,
    resetForm,
  } = useFormik({
    initialValues,
    validationSchema,
    onSubmit,
  });

  useLayoutEffect(() => {
    if (!id) return;
    setValues({
      ...values,
      name: channelData?.name,
      type: channelData?.type,
      provider: channelData?.provider,
      status: channelData?.status || "0",
    });
    if (channelData?.provider === "Meta") {
      setCustomMetaData({
        ...customMetaData,
        token: channelData?.customFields.token,
        // webhook_url: channelData?.customFields.webhook_url,
        whatsapp_business_account_id:
          channelData?.customFields.whatsapp_business_account_id,
        phone_number_id: channelData?.customFields.phone_number_id,
        from_number: channelData?.customFields.from_number,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelData, id]);

  // Create Channel Group & Navigate to Channel Group
  const onCreateChannel = async (values: any) => {
    setLoading(true);
    try {
      const payload = { ...values };
      const res: any = await dispatch(msgChannelCreate(payload)).unwrap();
      if (res?.statusCode === 201) {
        router.back();
        Success(res.data);
        resetForm();
      } else {
        Danger(res?.data);
      }
      setLoading(false);
    } catch (e: any) {
      setLoading(false);
      console.error("Create Channel Err --->", e?.message);
    }
  };

  // Update Channel Group & Navigate to Channel Group
  const onUpdateChannel = async (values: any) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        id,
      };
      console.log(payload);
      const res: any = await dispatch(msgChannelUpdate(payload)).unwrap();
      if (res?.statusCode === 200) {
        router.back();
        Success(res.data);
        resetForm();
        dispatch(updateSingleChannelData({}));
      } else {
        Danger(res?.data);
      }
      setLoading(false);
    } catch (e: any) {
      setLoading(false);
      console.error("Update Channel Err --->", e?.message);
    }
  };

  // console.log(channelData.customFields);

  return (
    <>
      <CardForm
        id={id}
        name="mc"
        managerName={managerName}
        length={id ? 0 : channels?.count}
        title={id ? "Edit Messaging Channel" : "Create Messaging Channel"}
        loading={loading}
        handleSubmit={handleSubmit}
        onDoneClick={handleSubmit}
        onCancelClick={() => {
          resetForm();
          router.back();
          id && dispatch(updateSingleChannelData({}));
        }}
      >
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
            name="type"
            label={
              <>
                Type <span className="text-red-500">*</span>
              </>
            }
            icon="Type"
            placeholder="Select Type"
            removable
            //options={msgChannelTypeOptions}
            options={
              userTenantData?.tenant_detail?.roles?.[0]?.module_permission
                ?.messaging?.whatsapp &&
              userTenantData?.tenant_detail?.roles?.[0]?.module_permission
                ?.messaging?.sms
                ? [
                    { value: "WhatsApp", label: "WhatsApp" },
                    { value: "SMS", label: "SMS" },
                  ]
                : userTenantData?.tenant_detail?.roles?.[0]?.module_permission
                    ?.messaging?.whatsapp
                ? [{ value: "WhatsApp", label: "WhatsApp" }]
                : userTenantData?.tenant_detail?.roles?.[0]?.module_permission
                    ?.messaging?.sms
                ? [{ value: "SMS", label: "SMS" }]
                : [] // Empty array if neither permission is granted
            }
            value={values.type}
            touched={touched}
            errors={errors}
            onChange={(e: any) => {
              setFieldValue("type", e.target.value);
            }}
            onBlur={handleBlur}
            isInfo
          />
          <Select
            name="provider"
            label={
              <>
                Provider <span className="text-red-500">*</span>
              </>
            }
            icon="Provider"
            placeholder="Select Provider"
            removable
            options={msgChannelProviderOptions}
            value={values.provider}
            touched={touched}
            errors={errors}
            onChange={(e: any) => {
              setFieldValue("provider", e.target.value);
            }}
            onBlur={handleBlur}
            isInfo
          />
          <Switch
            className="pt-[2px]"
            switchButtonClass="py-1.5"
            label="Status"
            value={values.status}
            onClick={(value: string) => setFieldValue("status", value)}
          />
        </div>

        <div className="shadow-box mb-10">
          <div className="py-4 px-6 rounded-t-md flex justify-between items-center text-primary bg-primary-v10">
            <span className="text-sm font-bold">Custom Fields</span>
          </div>

          {/* Meta Fields Start */}
          <div
            className={`py-6 px-4 bd-white gap-y-[30px] grid grid-cols-3 tsm:grid-cols-1 gap-x-4 `}
          >
            <Input
              name="token"
              label="Token"
              icon="Token"
              placeholder="Enter Token"
              value={customMetaData.token}
              touched={touched}
              errors={errors}
              onChange={(e: any) => {
                customDataChange("token", e.target.value);
              }}
              onBlur={handleBlur}
              isInfo
            />
            {/* <Input
                        name="webhook_url"
                        label="Webhook URL"
                        placeholder="Enter Webhook URL"
                        value={customMetaData.webhook_url}
                        touched={touched}
                        errors={errors}
                        onChange={(e: any) => {
                            customDataChange("webhook_url", e.target.value);
                        }}
                        onBlur={handleBlur}
                        isInfo
                    />*/}
            <Input
              name="whatsapp_business_account_id"
              label="WhatsApp Business Account ID"
              icon="WhatsAppBusiness"
              placeholder="Enter WhatsApp Business Account ID"
              value={customMetaData.whatsapp_business_account_id}
              touched={touched}
              errors={errors}
              onChange={(e: any) => {
                customDataChange(
                  "whatsapp_business_account_id",
                  e.target.value
                );
              }}
              onBlur={handleBlur}
              isInfo
            />
            <Input
              name="phone_number_id"
              label="Phone Number Id"
              placeholder="Enter Phone Number Id"
              icon="PhoneNumber"
              value={customMetaData.phone_number_id}
              touched={touched}
              errors={errors}
              onChange={(e: any) => {
                customDataChange("phone_number_id", e.target.value);
              }}
              onBlur={handleBlur}
              isInfo
            />
            <Input
              name="from_number"
              label="From Number"
              icon="PhoneNumber"
              placeholder="Enter From Number"
              value={customMetaData.from_number}
              touched={touched}
              errors={errors}
              onChange={(e: any) => {
                customDataChange("from_number", e.target.value);
              }}
              onBlur={handleBlur}
              isInfo
            />
          </div>
          {/* Meta Fields End */}
        </div>
      </CardForm>
    </>
  );
};

export default CreateEditMessagingChannelForm;
