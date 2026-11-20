
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn1Click(int param_1)

{
  char cVar1;
  int iVar2;
  int *piVar3;
  undefined2 extraout_var;
  int iVar4;
  int *in_FS_OFFSET;
  undefined1 uVar5;
  undefined4 *in_stack_ffffffc0;
  undefined *puVar6;
  int iStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_2c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_30 = &UNK_0078e75f;
  iStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_34;
  FUN_0051c9b8(*(undefined4 *)(param_1 + 0x35c),0,1,&uStack_1c);
  FUN_004095b4(uStack_1c,&uStack_18);
  iVar2 = FUN_00404b4c(uStack_18);
  if (0 < iVar2) {
    puVar6 = (undefined *)0x0;
    iVar2 = FUN_0044ab1c(&UNK_0078e77c,2,CONCAT22(extraout_var,_UNK_0078e770),0);
    if (iVar2 != 6) goto code_r0x0078e744;
  }
  puVar6 = &UNK_0078e79c;
  in_stack_ffffffc0 = &uStack_c;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_10,&uStack_14,in_stack_ffffffc0,
                       &uStack_8);
  uVar5 = cVar1 == '\0';
  if (!(bool)uVar5) {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x348),uStack_10);
    FUN_00404c90(uStack_14,*(undefined4 *)(param_1 + 0x400));
    if ((!(bool)uVar5) && (iVar2 = *(int *)(*(int *)(param_1 + 0x35c) + 0x24c) + -1, 0 < iVar2)) {
      iVar4 = 1;
      do {
        piVar3 = (int *)FUN_0051ca30(*(undefined4 *)(param_1 + 0x35c),iVar4);
        (**(code **)(*piVar3 + 0x44))();
        iVar4 = iVar4 + 1;
        iVar2 = iVar2 + -1;
      } while (iVar2 != 0);
    }
    FUN_004048e8(param_1 + 0x400,uStack_14);
  }
code_r0x0078e744:
  *in_FS_OFFSET = (int)in_stack_ffffffc0;
  FUN_004048b8(&uStack_1c,6,puVar6,&UNK_0078e766);
  return;
}

