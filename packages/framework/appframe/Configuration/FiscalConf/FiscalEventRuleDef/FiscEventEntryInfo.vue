<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscEventValueFetcherInfo from './FiscalEventValueFetcherInfo';
import {message} from 'ant-design-vue';

const props = defineProps(["eventDef", "eventEntryDef"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  eventDef: props.eventDef || null,
  eventEntryDef: props.eventEntryDef || null
});

const getEntryNameParam = () => {
  return {
    bookCode: _this.voInfo.getData().bookCode
  };
}
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemSuffix('bookCode', () => {
    return <DataTablePicker dataFormId="configuration-FiscalBookList" pageSize={5}
                            title={langData.base.appframe.configuration.selectAccountSet} onOk={(e, row) => {
      row && _this.voInfo.setData({
        bookCode: row.bookCode
      });
    }}/>;
  });
  _this.voInfo.setItemSuffix('entryName', () => {
    return <DataTablePicker dataFormId="configuration-FiscBookEntryList" params={getEntryNameParam} iconClick={() => {
      if (!_this.voInfo.getData().bookCode) {
        _this.$Modal.info({
          content: langData.base.appframe.configuration.pleaseChooseAccountSet
        });
        return false;
      }
      return true;
    }} pageSize={10} title={langData.base.appframe.configuration.chooseSubject} onOk={(e, row) => {
      if (row) {
        _this.$rest.get(`/configuration/fiscalBook/assist/${row.bookEntryId}`).then(results => {
          if (results.length > 0) {
            const dicts = results.map((item, index, arr) => {
              return {
                code: item.itemCode,
                name: item.itemName
              };
            });
            _this.voInfo.setItemDict('assists', () => results.map((item, index, arr) => {
              return {
                code: item.itemCode,
                name: item.itemName
              };
            }));
            _this.voInfo.setItemVisible('assists', true);
          } else {
            _this.voInfo.setItemVisible('assists', false);
            _this.voInfo.setValue(null);
          }
        });
      }
    }}/>;
  });
  _this.voInfo.setItemSuffix('valueFetcherShow', () => {
    return <Icon type="Icon-Form-SelectPopup-Nomal" onClick={() => {
      openValueFetcherModal();
    }} style={{
      height: 20,
      lineHeight: '23px',
      cursor: 'pointer'
    }}/>;
  });
}
const dataReady = (voInfo) => {
  const bookCode = voInfo.getValue('bookCode');
  const entryCode = voInfo.getValue('entryCode');
  if (entryCode && bookCode) {
    _this.$rest.get(`/configuration/fiscalBook/assist/${bookCode}/${entryCode}`).then(results => {
      if (results.length > 0) {
        const dicts = results.map((item, index, arr) => {
          return {
            code: item.itemCode,
            name: item.itemName
          };
        });
        console.log(dicts);
        _this.voInfo.setItemDict('assists', () => results.map((item, index, arr) => {
          return {
            code: item.itemCode,
            name: item.itemName
          };
        }));
        _this.voInfo.setItemVisible('assists', true);
      } else {
        _this.voInfo.setItemVisible('assists', false);
        _this.voInfo.setValue(null);
      }
    });
  }
}
const fiscEventEntrySave = (cb) => {
  const valueFetcher = _this.voInfo.getValue("valueFetcher");
  if (valueFetcher && valueFetcher.indexOf("$") !== -1) {
    _this.$Message.info(langData.base.appframe.configuration.amountValueConfiguredExpression);
  }
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    }
    cb && cb(err, values);
  });
}
const openValueFetcherModal = () => {
  _this.ValueFetcherModal = _this.$openModal(<FiscEventValueFetcherInfo params={{
    eventDef: state.eventDef,
    eventEntryDef: state.eventEntryDef,
    value: _this.voInfo.getValue("valueFetcher")
  }}/>, {
    defaultButton: false,
    title: langData.base.appframe.configuration.editAmountValue,
    footer: [<Button key="check"
                     onClick={() => checkValueFetcher()}>{langData.base.appframe.configuration.check}</Button>,
      <Button key="confirm" onClick={() => confirmValueFetcher()}
              type="primary">{langData.base.appframe.configuration.ok}</Button>]
  });
}
const checkValueFetcher = () => {
  if (_this.ValueFetcher_this.$Modal.getInstance().checkValue()) {
    message.success(`${langData.base.appframe.configuration.checkSuccess}!`);
    return true;
  } else {
    message.error(`${langData.base.appframe.configuration.checkFailed}!`);
    return false;
  }
}
const confirmValueFetcher = () => {
  if (_this.ValueFetcher_this.$Modal.getInstance().checkValue()) {
    _this.voInfo.setValue("valueFetcherShow", _this.ValueFetcher_this.$Modal.getInstance().getValueFetcherShow());
    _this.voInfo.setValue("valueFetcher", _this.ValueFetcher_this.$Modal.getInstance().getValueFetcher());
    _this.ValueFetcher_this.$Modal.close();
  } else {
    message.error(`${langData.base.appframe.configuration.checkFailed}!`);
  }
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscEventEntryInfo"
        formReady={formReady}
        dataReady={dataReady}
        params={{
          eventDef: state.eventDef,
          eventEntryDef: state.eventEntryDef
        }}
    />
  </div>;
}
defineExpose({fiscEventEntrySave})
</script>
<style lang='less'>

</style>
