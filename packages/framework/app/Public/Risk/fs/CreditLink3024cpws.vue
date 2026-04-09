<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
  
import { Upload,DataTable } from "@amix/components";

  const props = defineProps(["procId", "readOnly","custId","custName","idNo","relaReportId","entryId"]);

  const _render = () => {
    return (
      <div>
        <DataTable
          dataFormId="riskinfo-creditLink3024cpws"
          simpleTable={true}
          params={{
            procId: props.procId,
            readOnly: props.readOnly,
            custId: props.custId,
            custName: props.custName,
            idNo: props.idNo,
            relaReportId:props.relaReportId,
            entryId:props.entryId

          }}
          contextPath={'pre'}
     
        />
      </div>
    );
  };
</script>
<style lang="less"></style>