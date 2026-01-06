"use client";
import { useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";

// PROJECT IMPORT
import DashboardCard from "@/components/master-admin/dashboard/DashboardCard";
import { DashSelect } from "@/components/forms";
import { Chip, Icon, Loader, Table } from "@/components/ui-components";
import { getDateFilterOptions } from "@/helperFunctions";
import DonutChart from "@/components/master-admin/dashboard/DonutChart";
import UsageChart from "@/components/master-admin/dashboard/UsageChart";
import { ColumnsType } from "@/types/tableTypes";

// DATA IMPORT
import {
    accountDashboardCardData,
    accountDashboardChartData,
} from "./mock";
import { tenantDashboardGet, useTenantDashboardSelector } from "@/redux/slice/tenant-admin/tenantDashboardSlice";
import { useAppDispatch } from "@/redux/hooks";

// THIRD - PARTY IMPORT
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

// Static data for dashboard cards
const staticAccountDashboardData = {
    sipDevices: "125",
    managers: "8",
    agents: "45",
    inboundCampaigns: "12",
    outboundCampaigns: "18",
    blendedCampaigns: "6",
    callingNumbers: "35",
    activeCalls: "23",
};

// Static data for overview chart
const staticAccountDashboardOverview = {
    data: [
        { date: "2024-01-01", sip_devices: 120, managers: 7, agents: 42, campaigns: 15 },
        { date: "2024-01-02", sip_devices: 122, managers: 7, agents: 43, campaigns: 16 },
        { date: "2024-01-03", sip_devices: 125, managers: 8, agents: 44, campaigns: 17 },
        { date: "2024-01-04", sip_devices: 128, managers: 8, agents: 45, campaigns: 18 },
        { date: "2024-01-05", sip_devices: 130, managers: 8, agents: 46, campaigns: 19 },
        { date: "2024-01-06", sip_devices: 132, managers: 8, agents: 47, campaigns: 20 },
        { date: "2024-01-07", sip_devices: 135, managers: 8, agents: 48, campaigns: 21 },
    ]
};

// Static data for chart cards
const staticChartData = {
    callVolumeTrend: [
        { name: "Inbound", value: 45 },
        { name: "Outbound", value: 55 },
    ],
    campaignPerformance: [
        { name: "Active", value: 70 },
        { name: "Paused", value: 20 },
        { name: "Completed", value: 10 },
    ],
    deviceUsage: [
        { name: "Online", value: 80 },
        { name: "Offline", value: 20 },
    ],
};

// Static detailed data for table
const staticDetailedData = {
    // SIP Devices data
    sipDevices: {
        "2024-01-01": [
            { id: 1, device_name: "SIP Device 001", status: "Active", user: "John Doe", type: "Manager", last_activity: "2 hours ago" },
            { id: 2, device_name: "SIP Device 002", status: "Active", user: "Jane Smith", type: "Agent", last_activity: "1 hour ago" },
            { id: 3, device_name: "SIP Device 003", status: "Inactive", user: "Bob Johnson", type: "Agent", last_activity: "3 hours ago" },
            { id: 4, device_name: "SIP Device 004", status: "Active", user: "Alice Brown", type: "Manager", last_activity: "30 minutes ago" },
            { id: 5, device_name: "SIP Device 005", status: "Active", user: "Charlie Wilson", type: "Agent", last_activity: "45 minutes ago" },
        ],
        "2024-01-02": [
            { id: 1, device_name: "SIP Device 001", status: "Active", user: "John Doe", type: "Manager", last_activity: "1 hour ago" },
            { id: 2, device_name: "SIP Device 002", status: "Active", user: "Jane Smith", type: "Agent", last_activity: "2 hours ago" },
            { id: 3, device_name: "SIP Device 003", status: "Active", user: "Bob Johnson", type: "Agent", last_activity: "1.5 hours ago" },
            { id: 4, device_name: "SIP Device 004", status: "Active", user: "Alice Brown", type: "Manager", last_activity: "1 hour ago" },
            { id: 5, device_name: "SIP Device 005", status: "Inactive", user: "Charlie Wilson", type: "Agent", last_activity: "4 hours ago" },
        ],
    },
    // Managers data
    managers: {
        "2024-01-01": [
            { id: 1, name: "John Doe", email: "john.doe@company.com", department: "Sales", status: "Active", last_login: "2 hours ago" },
            { id: 2, name: "Alice Brown", email: "alice.brown@company.com", department: "Support", status: "Active", last_login: "1 hour ago" },
            { id: 3, name: "Mike Johnson", email: "mike.johnson@company.com", department: "Marketing", status: "Active", last_login: "30 minutes ago" },
            { id: 4, name: "Sarah Wilson", email: "sarah.wilson@company.com", department: "Sales", status: "Active", last_login: "45 minutes ago" },
            { id: 5, name: "David Lee", email: "david.lee@company.com", department: "Support", status: "Inactive", last_login: "3 hours ago" },
        ],
        "2024-01-02": [
            { id: 1, name: "John Doe", email: "john.doe@company.com", department: "Sales", status: "Active", last_login: "1 hour ago" },
            { id: 2, name: "Alice Brown", email: "alice.brown@company.com", department: "Support", status: "Active", last_login: "2 hours ago" },
            { id: 3, name: "Mike Johnson", email: "mike.johnson@company.com", department: "Marketing", status: "Active", last_login: "1.5 hours ago" },
            { id: 4, name: "Sarah Wilson", email: "sarah.wilson@company.com", department: "Sales", status: "Active", last_login: "1 hour ago" },
            { id: 5, name: "David Lee", email: "david.lee@company.com", department: "Support", status: "Inactive", last_login: "4 hours ago" },
        ],
    },
    // Agents data
    agents: {
        "2024-01-01": [
            { id: 1, name: "Jane Smith", email: "jane.smith@company.com", team: "Sales Team A", status: "Active", calls_handled: "15" },
            { id: 2, name: "Bob Johnson", email: "bob.johnson@company.com", team: "Support Team B", status: "Active", calls_handled: "12" },
            { id: 3, name: "Charlie Wilson", email: "charlie.wilson@company.com", team: "Sales Team A", status: "Inactive", calls_handled: "8" },
            { id: 4, name: "Emma Davis", email: "emma.davis@company.com", team: "Support Team B", status: "Active", calls_handled: "18" },
            { id: 5, name: "Tom Anderson", email: "tom.anderson@company.com", team: "Sales Team A", status: "Active", calls_handled: "14" },
        ],
        "2024-01-02": [
            { id: 1, name: "Jane Smith", email: "jane.smith@company.com", team: "Sales Team A", status: "Active", calls_handled: "16" },
            { id: 2, name: "Bob Johnson", email: "bob.johnson@company.com", team: "Support Team B", status: "Active", calls_handled: "13" },
            { id: 3, name: "Charlie Wilson", email: "charlie.wilson@company.com", team: "Sales Team A", status: "Active", calls_handled: "10" },
            { id: 4, name: "Emma Davis", email: "emma.davis@company.com", team: "Support Team B", status: "Active", calls_handled: "19" },
            { id: 5, name: "Tom Anderson", email: "tom.anderson@company.com", team: "Sales Team A", status: "Active", calls_handled: "15" },
        ],
    },
    // Campaigns data
    campaigns: {
        "2024-01-01": [
            { id: 1, name: "Q1 Sales Campaign", type: "Outbound", status: "Active", progress: "75%", total_calls: "150" },
            { id: 2, name: "Customer Support", type: "Inbound", status: "Active", progress: "90%", total_calls: "200" },
            { id: 3, name: "Product Demo", type: "Blended", status: "Paused", progress: "45%", total_calls: "80" },
            { id: 4, name: "Follow-up Calls", type: "Outbound", status: "Active", progress: "60%", total_calls: "120" },
            { id: 5, name: "Lead Generation", type: "Inbound", status: "Active", progress: "85%", total_calls: "180" },
        ],
        "2024-01-02": [
            { id: 1, name: "Q1 Sales Campaign", type: "Outbound", status: "Active", progress: "80%", total_calls: "160" },
            { id: 2, name: "Customer Support", type: "Inbound", status: "Active", progress: "95%", total_calls: "210" },
            { id: 3, name: "Product Demo", type: "Blended", status: "Active", progress: "50%", total_calls: "85" },
            { id: 4, name: "Follow-up Calls", type: "Outbound", status: "Active", progress: "65%", total_calls: "125" },
            { id: 5, name: "Lead Generation", type: "Inbound", status: "Active", progress: "90%", total_calls: "190" },
        ],
    },
};

const AccountDashboard = () => {
    const [overviewLoading, setOverviewLoading] = useState<boolean>(false);
    const [filter, setFilter] = useState({
        date: "1",
    });
    const selector: any = useTenantDashboardSelector();
    console.log("seedasas", selector);

    const [selectedDate, setSelectedDate] = useState<string>("2024-01-01");
    const [selectedDataType, setSelectedDataType] = useState<string>("sipDevices");
    const [selectedRows, setSelectedRows] = useState<string[]>([]);

    // Data type options
    const dataTypeOptions = [
        { value: "sipDevices", label: "SIP Devices" },
        { value: "managers", label: "Managers" },
        { value: "agents", label: "Agents" },
        { value: "campaigns", label: "Campaigns" },
    ];

    // Date options for the table
    const dateOptions = staticAccountDashboardOverview.data.map((item: any) => ({
        value: item.date,
        label: item.date,
    }));

    // Get table columns based on selected data type
    const getTableColumns = () => {
        switch (selectedDataType) {
            case "sipDevices":
                return [
                    { name: "device_name", title: "Device Name", sortable: true },
                    { name: "user", title: "User", sortable: true },
                    { name: "type", title: "Type", sortable: true },
                    { name: "status", title: "Status", sortable: true },
                    { name: "last_activity", title: "Last Activity", sortable: true },
                ];
            case "managers":
                return [
                    { name: "name", title: "Name", sortable: true },
                    { name: "email", title: "Email", sortable: true },
                    { name: "department", title: "Department", sortable: true },
                    { name: "status", title: "Status", sortable: true },
                    { name: "last_login", title: "Last Login", sortable: true },
                ];
            case "agents":
                return [
                    { name: "name", title: "Name", sortable: true },
                    { name: "email", title: "Email", sortable: true },
                    { name: "team", title: "Team", sortable: true },
                    { name: "status", title: "Status", sortable: true },
                    { name: "calls_handled", title: "Calls Handled", sortable: true },
                ];
            case "campaigns":
                return [
                    { name: "name", title: "Campaign Name", sortable: true },
                    { name: "type", title: "Type", sortable: true },
                    { name: "status", title: "Status", sortable: true },
                    { name: "progress", title: "Progress", sortable: true },
                    { name: "total_calls", title: "Total Calls", sortable: true },
                ];
            default:
                return [];
        }
    };

    // Get table data based on selected data type and date
    const getTableData = () => {
        const dataType = staticDetailedData[selectedDataType as keyof typeof staticDetailedData];
        if (dataType && dataType[selectedDate as keyof typeof dataType]) {
            return dataType[selectedDate as keyof typeof dataType];
        }
        return [];
    };

    // Simulate loading for overview data
    const onGetAccountDashboardOverview = async () => {
        setOverviewLoading(true);
        // Simulate API delay
        setTimeout(() => {
            setOverviewLoading(false);
        }, 500);
    };

    // Prepare chart data
    const prepareChartData = () => {
        const data = staticAccountDashboardOverview.data;
        const dates: string[] = [];
        const sipDevices: number[] = [];
        const managers: number[] = [];
        const agents: number[] = [];
        const campaigns: number[] = [];

        data.forEach((val: any) => {
            dates.push(val?.date);
            sipDevices.push(val?.sip_devices || 0);
            managers.push(val?.managers || 0);
            agents.push(val?.agents || 0);
            campaigns.push(val?.campaigns || 0);
        });

        const options = {
            chart: {
                width: "100%",
                type: "area" as const,
                toolbar: {
                    show: false,
                },
            },
            dataLabels: {
                enabled: false,
            },
            stroke: {
                curve: "smooth" as const,
            },
            xaxis: {
                type: "datetime" as const,
                categories: dates,
            },
            legend: {
                position: "right" as const,
                offsetY: 0,
                height: 230,
            },
            colors: ["#90E4BB", "#C8C7FF", "#E49090", "#FFB366"],
        };

        const series = [
            {
                name: "SIP Devices",
                data: sipDevices,
            },
            {
                name: "Managers",
                data: managers,
            },
            {
                name: "Agents",
                data: agents,
            },
            {
                name: "Campaigns",
                data: campaigns,
            },
        ];

        return { options, series };
    };
    const dispatch = useAppDispatch()

    // Fetching Dashboard Data
    const onGetDashboard = async (feature: any) => {
        console.log("featurefeature", feature);

        try {
            await dispatch(tenantDashboardGet({ feature: feature ? feature : "all" })).unwrap();
        } catch (err) {
            console.error("Get Dashboard Err =-=> ", err);
        }
    };

    return (
        <>
            <div className="space-y-5">
                {/* Main Cards */}
                <div className="grid grid-cols-4 gap-4">
                    <div className="tsm:flex tsm:gap-2 space-y-3 tsm:space-y-0 col-span-1 tsm:col-span-4">
                        {accountDashboardCardData?.map((val: any, index: number) => {
                            return (
                                <div key={index}>
                                    <DashboardCard
                                        {...val}
                                        count={selector[val?.name]}
                                        // count={staticAccountDashboardData[val?.name as keyof typeof staticAccountDashboardData] || "0"}
                                        onRefresh={() => {
                                            onGetDashboard(val?.refreshKey);
                                            // Refresh functionality can be implemented here if needed
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </div>

                    {/* Overview Chart with Detailed Data Table */}
                    <div className="col-span-3 tsm:col-span-4 bg-white rounded-md drop-shadow-lg">
                        <div className="mx-3 py-2 flex justify-between items-center">
                            <div className="text-heading text-xm font-bold bg-blue-50 w-[70%] p-2 ml-2 rounded-[25px]">
                                Account Overview
                            </div>
                            <div className="flex gap-2 items-center">
                                <DashSelect
                                    name="dateFilter"
                                    options={getDateFilterOptions()}
                                    value={filter.date}
                                    onChange={(e: any) => {
                                        setFilter({
                                            ...filter,
                                            date: e.target.value,
                                        });
                                    }}
                                />
                                <Icon
                                    className="cursor-pointer"
                                    name="Refresh2"
                                    width={15}
                                    height={15}
                                    alt="Refresh"
                                    onClick={() => {
                                        onGetAccountDashboardOverview();
                                    }}
                                />
                            </div>
                        </div>
                        <div className="w-full area">
                            {overviewLoading ? (
                                <Loader height={200} />
                            ) : staticAccountDashboardOverview?.data?.length ? (
                                <ReactApexChart
                                    {...prepareChartData()}
                                    type="area"
                                    height={200}
                                    width={"100%"}
                                />
                            ) : (
                                <div className="w-full h-[200px] flex items-center justify-center">
                                    <Chip title="Record Not Found" />
                                </div>
                            )}
                        </div>

                        {/* Detailed Data Table inside the chart card */}
                        <div className="border-t border-gray-200 p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">
                                    Detailed Data
                                </h3>
                                <div className="flex gap-2 items-center">
                                    <DashSelect
                                        name="dataTypeFilter"
                                        options={dataTypeOptions}
                                        value={selectedDataType}
                                        onChange={(e: any) => {
                                            setSelectedDataType(e.target.value);
                                        }}
                                    />
                                    <DashSelect
                                        name="tableDateFilter"
                                        options={dateOptions}
                                        value={selectedDate}
                                        onChange={(e: any) => {
                                            setSelectedDate(e.target.value);
                                        }}
                                    />
                                </div>
                            </div>
                            <Table
                                columns={getTableColumns()}
                                data={getTableData()}
                                selectedRows={selectedRows}
                                onSelectRow={(checked: boolean, data: any, array: string[]) => {
                                    setSelectedRows(array);
                                }}
                                pagination={false}
                                selectable={true}
                            />
                        </div>
                    </div>
                </div>

                {/* Chart Cards */}
                {/* <div className="grid grid-cols-3 gap-4 tsm:grid-cols-1">
                    {accountDashboardChartData?.map((val: any, idx: number) => (
                        <div key={idx}>
                            <UsageChart
                                title={val?.title}
                                data={JSON.stringify(staticChartData[val?.name as keyof typeof staticChartData])}
                            />
                        </div>
                    ))}
                </div> */}
            </div>
        </>
    );
};

export default AccountDashboard; 