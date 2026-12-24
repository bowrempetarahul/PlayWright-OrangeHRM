import { randomInt } from 'node:crypto';
import { test, expect } from '../fixtures/test';
import { testData } from '../utils/test-data';
import { uniqueLastName } from '../utils/unique-name';

test.describe('Personnel Information Management', () => {
  test('TC04 - Search for an existing employee @smoke', async ({ employeeList }) => {
    const employee = await employeeList.firstEmployee();
    await employeeList.searchByName(employee.name, true);
    await employeeList.expectEmployeeId(employee.id);
  });

  test('TC05 - Search for a non-existing employee', async ({ employeeList }) => {
    await employeeList.searchByName(testData.invalidEmployee, false);
    await employeeList.expectNoRecords();
  });

  test('TC06 - Open Add Employee page', async ({ addEmployee }) => {
    await expect(addEmployee.firstName).toBeVisible();
    await expect(addEmployee.lastName).toBeVisible();
  });

  test('TC07 - Validate empty First Name', async ({ addEmployee }) => {
    await addEmployee.fillName('', 'OnlyLastName');
    await addEmployee.save();
    await expect(addEmployee.firstNameError).toHaveText('Required');
  });

  test('TC08 - Create an employee and find the employee @e2e', async ({ addEmployee, employeeList }) => {
    const first = testData.newEmployee.firstName;
    const last = uniqueLastName(testData.newEmployee.lastName);
    const id = randomInt(100_000_000, 1_000_000_000).toString();
    await test.step('Create a uniquely named demo employee', async () => {
      await addEmployee.fillName(first, last);
      await addEmployee.fillEmployeeId(id);
      await addEmployee.save();
      await addEmployee.expectPersonalDetails();
    });
    await test.step('Find the new employee in the list', async () => {
      await employeeList.openEmployeeList();
      await employeeList.searchByName(`${first} ${last}`, true);
      await employeeList.expectEmployeeId(id);
    });
  });
});
