<template>
  <component :is="_renderCompany"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";
import { Button } from 'ant-design-vue';
import CollRecordList from "./CollRecordList";
import CaseCollEquipList from "./CaseCollEquipList";
import CaseCollRentPlanList from "./CaseCollRentPlanList";
import CaseCollAllRecordList from "./CaseCollAllRecordList";
import CasePayerRecordList from "./CasePayerRecordList";
import CaseCollOverdueInfo from "./CaseCollOverdueInfo";

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);
const collRecordListRef = ref(null);
const casePayerRecordListRef = ref(null);


const refresh = () => {
  collRecordListRef.value.tableRefresh()
  casePayerRecordListRef.value.tableRefresh();
}

const _renderCompany = () => {
  return (
    <div>
      <div>
        <Fieldset legend="逾期基本信息">
          <CaseCollOverdueInfo
            param={{ ...props.param }}
          />
        </Fieldset>
      </div>

      <div>
        <Fieldset legend="租赁物信息">
          <CaseCollEquipList
            param={{ ...props.param }}
          />
        </Fieldset>
      </div>

      <div>
        <Fieldset legend="租金计划">
          <CaseCollRentPlanList
            param={{ ...props.param }}
          />
        </Fieldset>
      </div>
      <CollRecordList
        ref={collRecordListRef}
        param={{ ...props.param }}
      />
      <div>
        <Fieldset legend="催收记录总览">
          <CasePayerRecordList
              ref={casePayerRecordListRef}
              param={{ ...props.param }}
          />
        </Fieldset>

      </div>
    </div>
  );
};
defineExpose({
  refresh
});
</script>
