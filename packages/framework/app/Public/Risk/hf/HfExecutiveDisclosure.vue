<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
  
import { Upload,DataTable } from "@amix/components";

  const props = defineProps(["procId", "readOnly","custId","custName","idNo","relaReportId"]);


  const _render = () => {
    return (
      <div>
        <DataTable
          dataFormId="riskinfo-HfExecutiveDisclosure"
          simpleTable={true}
          params={{
            procId: props.procId,
            readOnly: props.readOnly,
            custId: props.custId,
            custName: props.custName,
            idNo: props.idNo,
            relaReportId:props.relaReportId

          }}
          contextPath={'pre'}
     
        />
      </div>
    );
  };
</script>
<style lang="less"></style>