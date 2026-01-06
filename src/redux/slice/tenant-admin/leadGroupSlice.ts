import { useMemo } from "react";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// PROJECT IMPORT
import {
  allLeadGroup,
  createLeadGroup,
  deleteLeadGroup,
  leadGroup,
  exportLeadGroup,
  removeLeadGroupStatus,
  searchLeadGroup,
  singleLeadGroup,
  updateLeadGroup,
  updateLeadGroupStatus,
  deleteAllLeads
} from "@/redux/services/tenant-admin/leadGroupServices";
import { RootState } from "../../store";
import { useAppSelector } from "../../hooks";

// TYPES IMPORT
import { OptionTypes } from "@/types/formTypes";

interface InitialState {
  isLoading: boolean;
  leadGroupData: any;
  allLeadGroupData: any;
  singleLeadGroupData: any;
  leadGroupOptions: OptionTypes[];
}

const initialState: InitialState = {
  isLoading: false,
  leadGroupData: [],
  allLeadGroupData: [],
  singleLeadGroupData: {},
  leadGroupOptions: [],
};

export const leadGroupGet = createAsyncThunk(
  "leadGroup/get",
  async (params: any) => {
    return await leadGroup(params);
  }
);

export const leadGroupSingleGet = createAsyncThunk(
  "leadGroup/single-get",
  async (id: string) => {
    return await singleLeadGroup(id);
  }
);

export const leadGroupSearch = createAsyncThunk(
  "leadGroup/search",
  async (payload: any) => {
    return await searchLeadGroup(payload);
  }
);

export const leadGroupCreate = createAsyncThunk(
  "leadGroup/create",
  async (payload: any) => {
    return await createLeadGroup(payload);
  }
);

export const leadGroupUpdate = createAsyncThunk(
  "leadGroup/update",
  async (payload: any) => {
    const { id, ...rest } = payload;
    return await updateLeadGroup(id, rest);
  }
);

export const leadGroupStatusUpdate = createAsyncThunk(
  "leadGroup-status/update",
  async (payload: any) => {
    const { id, ...rest } = payload;
    return await updateLeadGroupStatus(id, rest);
  }
);

export const leadGroupStatusRemove = createAsyncThunk(
  "leadGroup-status/remove",
  async (payload: any) => {
    return await removeLeadGroupStatus(payload);
  }
);

export const leadGroupDelete = createAsyncThunk(
  "leadGroup/delete",
  async (id: string) => {
    return await deleteLeadGroup(id);
  }
);

export const leadGroupOptionsGet = createAsyncThunk(
  "leadGroup-options/getAll",
  async () => {
    return await allLeadGroup();
  }
);

export const deleteAllLeadsFromLeadGroup = createAsyncThunk(
  "leadGroup-options/delete",
  async (id: string) => {
    return await deleteAllLeads(id);
  }
);

export const leadGroupExport = createAsyncThunk(
  "lead-group-export-user-info/export",
  async ( params:any ) => {
    console.log("DDD",params);
    const {name,id} = params;
    return await exportLeadGroup( id , name );
  }
);

const prepareData = (payload: any) => {
  const data = payload?.data;
  const count = payload?.count;

  const newData = data?.map((val: any) => {
      return {
          ...val,
          user_group_name:val.user_group[0].name || "",
      };
  });

  return { data: newData, count };
};

const leadGroupSlice = createSlice({
  name: "leadGroup",
  initialState,
  reducers: {
    updateSingleLeadGroupData: (state, action) => {
      state.singleLeadGroupData = action.payload ? action.payload : {};
    },
    clearLeadGroup: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(leadGroupGet.pending, (state, action: PayloadAction<any>) => {
        state.isLoading = true;
      })
      .addCase(leadGroupGet.fulfilled, (state, action: PayloadAction<any>) => {
        state.leadGroupData = prepareData(action.payload)
        state.isLoading = false;
      })
      .addCase(leadGroupGet.rejected, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
      });

    builder
      .addCase(leadGroupSearch.pending, (state, action: PayloadAction<any>) => {
        state.isLoading = true;
      })

      .addCase(
        leadGroupSearch.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.leadGroupData = prepareData(action.payload)
          state.isLoading = false;
        }
      )
      .addCase(
        leadGroupSearch.rejected,
        (state, action: PayloadAction<any>) => {
          state.isLoading = false;
        }
      );

    builder.addCase(
      leadGroupOptionsGet.fulfilled,
      (state, action: PayloadAction<any>) => {
        state.leadGroupOptions = action.payload?.data?.map((val: any) => ({
          value: val.uuid,
          label: val.name,
        })) || []
      }
    );
  },
});

export default leadGroupSlice.reducer;

export const { updateSingleLeadGroupData, clearLeadGroup } =
  leadGroupSlice.actions;

export const selectIsLoading = (state: RootState) => state.leadGroup.isLoading;
export const useIsLoading = () => {
  const isLoading = useAppSelector(selectIsLoading);
  return useMemo(() => isLoading, [isLoading]);
};

export const selectLeadGroupData = (state: RootState) =>
  state.leadGroup.leadGroupData;
export const useLeadGroupData = () => {
  const leadGroupData = useAppSelector(selectLeadGroupData);
  return useMemo(() => leadGroupData, [leadGroupData]);
};

export const selectSingleLeadGroup = (state: RootState) =>
  state.leadGroup.singleLeadGroupData;
export const useSingleLeadGroup = () => {
  const leadGroupData = useAppSelector(selectSingleLeadGroup);
  return useMemo(() => leadGroupData, [leadGroupData]);
};

export const selectAllLeadGroupData = (state: RootState) =>
  state.leadGroup.allLeadGroupData;
export const useAllLeadData = () => {
  const allLeadGroupData = useAppSelector(selectAllLeadGroupData);
  return useMemo(() => allLeadGroupData, [allLeadGroupData]);
};

export const selectLeadGroupOptions = (state: RootState) =>
  state.leadGroup.leadGroupOptions;
export const useLeadGroupOptions = () => {
  const leadGroupOptions = useAppSelector(selectLeadGroupOptions);
  return useMemo(() => leadGroupOptions, [leadGroupOptions]);
};
