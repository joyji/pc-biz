<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalBookSummary from './FiscalBookSummary'

const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.LinkedTemplate = {
  code: "bookName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => openFiscalBook(record)}>{text}</a>
    )
  }
}

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openFiscalBookSummary
  }, {
    name: langData.base.appframe.configuration.delete,
    selectBind: rows => showDeleteBtn(rows),
    onClick: deleteFiscalBook
  }, {
    name: langData.base.appframe.configuration.checkVoucher,
    selectBind: true,
    onClick: openVoucherList
  }]);
  _this.voList.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
  _this.voList.setColumnTemplate('bookStatus', (taxt, record, i) => {
    return <Switch defaultChecked={record.bookStatus === 'Enable'}
                   onChange={checked => bookStatusOnChange(checked, record)}/>;
  });
}
const bookStatusOnChange = (checked, record) => {
  record.bookStatus = checked ? 'Enable' : 'UnEnable';
  _this.voList.saveData([record], true);
}
const showDeleteBtn = (rows) => {
  if (rows.length !== 1) {
    return true;
  }
  const bookStatus = rows[0].bookStatus;
  return bookStatus === 'Enable';
}
const openVoucherList = () => {
  const row = _this.voList.getSelectedRows()[0];
  const {
    bookCode
  } = row;
  _this.$flexTabs.open(`${langData.base.appframe.configuration.ChargeAccount}`, 'Common/Voucher', {
    bookCode
  });
}
const openFiscalBook = (row) => {
  const {
    bookName,
    bookCode,
    bookStatus
  } = row;
  _this.$flexTabs.open(`${langData.base.appframe.configuration.accountSetOfDetails}|${bookName}`, 'Configuration/FiscalConf/FiscalBookConf/FiscalBookTab', {
    bookCode,
    bookStatus,
    ...props,
    refresh: tableRefresh
  });
}
const openFiscalBookSummary = () => {
  const addAccount = langData.base.appframe.configuration.addAccount;
  _this.$openModal(<FiscalBookSummary {...props}{...attrs} />, {
    title: addAccount,
    defaultButton: true,
    width: '35%',
    onOk: (modal, component, but) => {
      component.summarySave((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh && tableRefresh();
        } else {
          but.setDisabled(false);
        }
      });
    },
    onCancel(a, b) {
    }
  });
}
const deleteFiscalBook = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.configuration.pleaseSelectOneLine);
    return;
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.voList.deleteRows(selectedRows);
    }
  });
}
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="configuration-FiscalBookList"
        formReady={formReady}
        showPagination={false}
        operationFunction={_this.LinkedTemplate}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
