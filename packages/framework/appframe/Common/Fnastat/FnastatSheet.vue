<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["fnastat"])
const _this = getCurrentInstance().proxy;
_this.fnastatThis = props.fnastat;
_this.selectTd = null;
_this.editableIndexMap = new Map();

_this.tdDomObj = {};
_this.colspan = {};
const containerRef = ref(null);

const state = reactive({
  loading: false,
  subjects: _this.fnastatThis.subjects
});

const parseColumnExpr = (expr) => {
  const c = expr.split(';');
  const numberRegexp = /D(\[)(\d+)(\])/;
  const stringRegexp = /S(\[)(\d+)(\])/;
  const nr = c[1].match(numberRegexp);
  const sr = c[1].match(stringRegexp);
  let idx = -1;
  let type = 'S';
  const style = null;
  if (nr != null) {
    idx = parseInt(nr[2]); // 取匹配到的分组1
    type = 'D';
  }
  if (sr != null) {
    idx = parseInt(sr[2]); // 取匹配到的分组1
    type = 'S';
  }
  return {
    'id': c[1],
    'name': c[0],
    'index': idx,
    type,
    'editor': c[2]
  };
}

const parseHeaderObject = () => {
  _this.fnastatThis.columnObjects = [];
  for (let i = 0; i < _this.fnastatThis.columns.length; i++) {
    _this.fnastatThis.columnObjects.push(parseColumnExpr(_this.fnastatThis.columns[i]));
  }
}

parseHeaderObject();

onMounted(() => {
  for (const k in props.colspan) {
    const v = props.colspan[k];
    if (v > 1) {
      const domId = `C${k}`;
      const cell = containerRef.value.querySelector(`#${domId}`);
      if (cell) {
        cell.setAttribute("colspan", v);
      }
    }
  }
})

const dataChange = (value, rowIndex, columnIndex) => {
  if (typeof value !== 'object') {
    state.subjects[rowIndex].values[columnIndex] = value;
  }
}
const parseSubjectHeader = (expr) => {
  const columns = expr.split("|");
  return columns.map((colExpr, index) => {
    return parseColumnExpr(colExpr);
  });
}

const getHeader = () => {
  return _this.fnastatThis.columnObjects.map((item, index) => {
    return <th key={index}><span>{item.name}</span></th>;
  });
}
const getSubjectRows = () => {
  return state.subjects.map((subject, index) => {
    const reading = subject.style && subject.style.indexOf('readonly:true') >= 0;
    const className = reading ? 'reading-row' : '';
    return <tr key={index} className={className}>
      <td>
        <pre>{subject.name}</pre>
      </td>
      {getSubjectRow(subject, index)}
    </tr>;
  });
}
const getSubjectRow = (subject, rowIndex) => {
  const values = subject.values;
  const reading = subject.style && subject.style.indexOf('readonly:true') >= 0;
  const dataColumns = subject.dataColumns; // 单独针对一行配置了列属性
  let rowColumnObject;
  if (dataColumns) {
    rowColumnObject = parseSubjectHeader(dataColumns);
  }
  let preColIndex = -1;
  return values.map((v, vIndex) => {
    const subjectsIndex = `${rowIndex},${vIndex}`;
    let editable = false;
    let dataType = "string";
    let readonly = true;
    if (vIndex === 0) {
      // 数据行中，第一行可编辑
      readonly = false;
    }
    const columnObjects = rowColumnObject || _this.fnastatThis.columnObjects;
    const colIdx = vIndex + 1;
    _this.colspan[`${rowIndex}-${colIdx}`] = 1;
    if (colIdx > columnObjects.length - 1) {
      if (preColIndex > -1) {
        // console.log('colspan',_this.colspan[`${rowIndex}-${preColIndex}`],subject);
        _this.colspan[`${rowIndex}-${preColIndex}`] += 1; // 处理后一个单元格没内容时，前一个单元格自动占用
      }
      return '';
    }
    const colObj = columnObjects[colIdx];
    let content = v;
    if (!colObj || !colObj.editor) {
      console.warn('rowIndex:', rowIndex, 'col:', colIdx, subject);
      return;
    }
    const onKeyUpFucObj = {
      onKeyUp: e => {
        handleKeyUp(e, rowIndex, vIndex);
      }
    };
    switch (colObj.editor) {
      case 'LAB':
        content = colObj.type === 'D' ? v ? Number(v).toFixed(2) : 0.00 : v;
        break;
      case 'CCY':
        if (!reading && !readonly) {
          editable = true;
          dataType = 'float';
        }
        content = <Currency value={v} decimalDigits={2}
                            onBlur={value => dataChange(value, rowIndex, vIndex)} {...onKeyUpFucObj} reading={reading}
                            readOnly={readonly}/>;
        break;
      case 'INPUT':
        if (!reading) {
          editable = true;
        }
        content = <Text value={v} onBlur={value => dataChange(value, rowIndex, vIndex)} valuenullholder={' '}
                        reading={reading} {...onKeyUpFucObj} />;
        break;
      case 'TXT':
        if (!reading) {
          editable = true;
        }
        content = <TextArea value={v} onBlur={value => dataChange(value, rowIndex, vIndex)}
                            reading={reading} {...onKeyUpFucObj} />;
        break;
      case 'INT':
        if (!reading) {
          editable = true;
          dataType = 'int';
        }
        content = <NumberInput value={v} onBlur={value => dataChange(value, rowIndex, vIndex)} {...onKeyUpFucObj}
                               reading={reading}/>;
        break;
      case 'NULL':
        content = <span className="null-holder">&nbsp;</span>;
        break;
      default:
    }
    preColIndex = colIdx;
    const eventFunction = {
      onClick: e => {
        handleClickTd(e, editable);
      },
      onMouseDown: e => {
        handleMouseDown(e, editable);
      }
    };
    if (editable) {
      _this.editableIndexMap.set(subjectsIndex, dataType);
      eventFunction.onPaste = e => {
        handlePasteTd(e, subjectsIndex);
      };
    }
    return <td key={vIndex} id={`C${rowIndex}-${colIdx}`} ref={tdDom => {
      if (editable) {
        _this.tdDomObj[subjectsIndex] = tdDom;
      }
    }} {...eventFunction}>{content}</td>;
  });
}
const saveFnastat = () => {
  _this.fnastatThis.subjects = state.subjects;
  state.loading = true;
  _this.$rest.post('/common/Fnastat/saveFsSubjectAndCalc', _this.fnastatThis).then(res => {
    if (res) {
      state.subjects = res.fnastat.subjects;
      state.loading = false;
    }
  });
}
const downloadData = () => {
  const fnastatId = _this.fnastatThis.id;
  _this.$rest.download(`/common/Fnastat/downloadFnastatData`, 'get', {
    fnastatId
  });
}
const downloadTemplate = () => {
  const defId = _this.fnastatThis.definitionId;
  const bookId = _this.fnastatThis.objectNo;
  _this.$rest.download(`/common/Fnastat/downloadFnastatTemplate`, 'get', {
    'fnstatDefId': defId,
    bookId
  });
}
const uploadCallback = (status, ret) => {
  if (status === 'done') {
    state.subjects = ret.response.subjects;
  }
  if (status === 'error') {
    _this.$Notify.error({
      message: ret.response.message
    });
  }
}
const handleClickTd = (e, editable) => {
  let dom = e.target;
  const upperCaseTagName = dom.tagName.toUpperCase();
  _this.selectTd && (_this.selectTd.style.background = '');
  if (!editable) {
    _this.selectTd = null;
    return;
  } else {
    if (upperCaseTagName === 'SPAN') {
      dom = dom.parentNode;
    } else if (upperCaseTagName !== 'TD') {
      _this.selectTd = null;
      return;
    }
  }
  if (_this.selectTd === dom) {
    _this.selectTd = null;
    return;
  }
  _this.selectTd = dom;
  _this.selectTd.style.background = '#F0E68C';
}
const handlePasteTd = (e, originIndex) => {
  if (_this.selectTd) {
    const pasteData = (e.clipboardData || window.clipboardData).getData('text');
    const pasteRowArr = pasteData.split('\n');
    // 可能会多拆除出来一行空行 遍历长度-1
    const [originRowIndex, originColumnIndex] = originIndex.split(',');
    const length = pasteRowArr[pasteRowArr.length - 1] === '' ? pasteRowArr.length - 1 : pasteRowArr.length;
    for (let i = 0; i < length; i++) {
      const subjectsRowIndex = Number(originRowIndex) + i;
      const pasteRow = pasteRowArr[i].split('\t');
      for (let j = 0; j < pasteRow.length; j++) {
        const subjectsColumnIndex = Number(originColumnIndex) + j;
        if (_this.editableIndexMap.has(`${subjectsRowIndex},${subjectsColumnIndex}`)) {
          const dataType = _this.editableIndexMap.get(`${subjectsRowIndex},${subjectsColumnIndex}`);
          let value = pasteRow[j];
          // 防止粘贴错误数据类型
          if (dataType === 'int') {
            // 替换非数字 . -
            value = value.replace(/[^\d.-]/g, '');
            if (!isNaN(value)) {
              value = parseInt(value);
            } else {
              value = 0;
            }
          } else if (dataType === 'float') {
            // 替换非数字 . -
            value = value.replace(/[^\d.-]/g, '');
            if (!isNaN(value)) {
              value = parseFloat(value);
            } else {
              value = 0;
            }
          }
          state.subjects[subjectsRowIndex].values[subjectsColumnIndex] = value;
        }
      }
    }
    e.preventDefault();
  }
}
const handleMouseDown = (e, editable) => {
  // 监听右键点击触发点击单元格事件
  if (e.button === 2) {
    handleClickTd(e, editable);
  }
}
const handleKeyUp = (e, rowIndex, vIndex) => {
  let newRowIndex = rowIndex + 1;
  let subjectsIndex = `${newRowIndex},${vIndex}`;
  if (e.keyCode === 13) {
    while (!_this.tdDomObj[subjectsIndex]) {
      newRowIndex++;
      subjectsIndex = `${newRowIndex},${vIndex}`;
      if (newRowIndex > state.subjects.length - 1) {
        break;
      }
    }
    if (_this.tdDomObj[subjectsIndex]) {
      _this.tdDomObj[subjectsIndex].querySelector('.ant-input').focus();
    } else {
      _this.tdDomObj[`${rowIndex},${vIndex}`].querySelector('.ant-input').blur();
    }
  }
}

const render = () => {
  const {loading} = state;
  return loading ? <div style={{textAlign: 'center'}}>
    <Spin spinning={loading} tip={langData.base.appframe.common.isCalculated}/>
  </div> : <div ref={containerRef} class='fnastat-btn-bar'>
    {_this.fnastatThis.unifiedCode !== 'Indicator' ? <div style={{
      display: 'flex'
    }}>
      <Button onClick={downloadData} type={"primary"} icon={"Icon-Btn-Download-4"} style={{
        marginRight: '0px'
      }}>{langData.base.appframe.common.downloadData}</Button>
      <Button onClick={saveFnastat} type={"success"} icon={"Icon-Btn-Save-3"} style={{
        margin: '0px 3px'
      }}>{langData.base.appframe.common.save}</Button>
      <Button onClick={downloadTemplate} type={"default"} icon={"Icon-Btn-Download-4"} style={{
        margin: '0px'
      }}>{langData.base.appframe.common.downloadTemplate}</Button>
      <Upload name={langData.base.appframe.common.import}
              action={`/common/Fnastat/importFnastatData?fnastatId=${_this.fnastatThis.id}`} onChange={uploadCallback}/>
    </div> : <div>
      <Button onClick={saveFnastat}>{langData.base.appframe.common.calculateData}</Button>
    </div>}
    <div class="fnastat-sheet">
      <table class="fnastat-sheet-table">
        <thead>
        <tr>{getHeader()}</tr>
        </thead>
        <tbody>
        {getSubjectRows()}
        </tbody>
      </table>
    </div>
  </div>;
}

</script>
<style lang='less'>
@import './fnastat-sheet.css';

</style>
