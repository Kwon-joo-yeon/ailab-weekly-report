/**
 * AILab 주간 업무보고 시스템 - Google Apps Script Web App
 *
 * 설치 방법:
 * 1. Google Sheets 메뉴 > 확장 프로그램 > Apps Script
 * 2. 이 코드 전체를 붙여넣기
 * 3. 배포 > 새 배포 > 유형: 웹 앱
 * 4. 실행 계정: 나 / 액세스 권한: 모든 사용자
 * 5. 배포 후 URL을 .env 파일의 VITE_APPS_SCRIPT_URL에 입력
 *
 * 시트 이름이 다를 경우 아래 SHEET_NAMES 상수를 수정하세요.
 */

var SHEET_NAMES = {
  tasks: 'Tasks',
  projects: 'Projects',
  users: 'Users'
};

function doGet(e) {
  try {
    var params = e ? e.parameter : {};
    var action = params.action || 'all';
    var fromDate = params.from || '';
    var toDate = params.to || '';

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var result = {};

    if (action === 'all' || action === 'tasks') {
      result.tasks = getTasks(ss, fromDate, toDate);
    }
    if (action === 'all' || action === 'projects') {
      result.projects = getProjects(ss);
    }
    if (action === 'all' || action === 'users') {
      result.users = getUsers(ss);
    }
    if (action === 'weeks') {
      result.availableWeeks = getAvailableWeeks(ss);
    }

    result.fetchedAt = new Date().toISOString();
    result.success = true;

    return buildResponse(result);
  } catch (err) {
    return buildResponse({ success: false, error: err.toString() });
  }
}

function buildResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getHeaders(sheet) {
  var data = sheet.getDataRange().getValues();
  if (data.length === 0) return [];
  return data[0].map(function(h) { return String(h).trim(); });
}

function rowToObject(headers, row) {
  var obj = {};
  headers.forEach(function(header, i) {
    var val = row[i];
    if (val instanceof Date) {
      obj[header] = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    } else {
      obj[header] = val !== undefined && val !== null ? String(val).trim() : '';
    }
  });
  return obj;
}

function getTasks(ss, fromDate, toDate) {
  var sheet = ss.getSheetByName(SHEET_NAMES.tasks);
  if (!sheet) throw new Error('Tasks 시트를 찾을 수 없습니다.');

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0].map(function(h) { return String(h).trim(); });
  var tasks = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0] || String(row[0]).trim() === '') continue; // 빈 행 스킵

    var obj = rowToObject(headers, row);

    // 날짜 범위 필터링 (weekKey 기준)
    if (fromDate && toDate) {
      var weekKey = obj['weekKey'] || '';
      if (weekKey < fromDate || weekKey > toDate) continue;
    }

    // 숫자 필드 변환
    obj['progress'] = parseFloat(obj['progress']) || 0;
    obj['lastWeekProgress'] = parseFloat(obj['lastWeekProgress']) || 0;

    tasks.push(obj);
  }

  return tasks;
}

function getProjects(ss) {
  var sheet = ss.getSheetByName(SHEET_NAMES.projects);
  if (!sheet) throw new Error('Projects 시트를 찾을 수 없습니다.');

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0].map(function(h) { return String(h).trim(); });
  var projects = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0] || String(row[0]).trim() === '') continue;
    projects.push(rowToObject(headers, row));
  }

  return projects;
}

function getUsers(ss) {
  var sheet = ss.getSheetByName(SHEET_NAMES.users);
  if (!sheet) throw new Error('Users 시트를 찾을 수 없습니다.');

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0].map(function(h) { return String(h).trim(); });
  var users = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0] || String(row[0]).trim() === '') continue;
    users.push(rowToObject(headers, row));
  }

  return users;
}

function getAvailableWeeks(ss) {
  var sheet = ss.getSheetByName(SHEET_NAMES.tasks);
  if (!sheet) return [];

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0].map(function(h) { return String(h).trim(); });
  var weekKeyIdx = headers.indexOf('weekKey');
  if (weekKeyIdx === -1) return [];

  var weeks = {};
  for (var i = 1; i < data.length; i++) {
    var val = String(data[i][weekKeyIdx]).trim();
    if (val) weeks[val] = true;
  }

  return Object.keys(weeks).sort().reverse();
}

/**
 * 테스트용 함수 - Apps Script 에디터에서 실행해서 동작 확인
 */
function testDoGet() {
  var result = doGet({ parameter: { action: 'all' } });
  Logger.log(result.getContent());
}
