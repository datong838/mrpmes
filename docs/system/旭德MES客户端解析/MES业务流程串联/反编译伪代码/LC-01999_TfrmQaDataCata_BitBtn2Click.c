
void BitBtn2Click(int param_1)

{
  char cVar1;
  int iVar2;
  int *in_FS_OFFSET;
  undefined4 *puVar3;
  int iVar4;
  int iStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_28 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_2c = &UNK_0067fab1;
  iStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_30;
  cVar1 = (**(code **)(**(int **)(param_1 + 0x32c) + 0xc4))();
  if (cVar1 != '\0') {
    FUN_00451a88(*(undefined4 *)(param_1 + 0x360),&uStack_1c);
    FUN_004095b4(uStack_1c,&uStack_14);
  }
  cVar1 = (**(code **)(**(int **)(param_1 + 0x340) + 0xc4))();
  if (cVar1 != '\0') {
    uStack_18 = *(undefined4 *)(param_1 + 0x3fc);
  }
  iVar4 = param_1 + 0x400;
  puVar3 = &uStack_18;
  cVar1 = func_0x0067bd1c(*(undefined4 *)PTR_DAT_00a7d5a8,&uStack_14,&uStack_8,puVar3,&uStack_c,
                          iVar4,&uStack_10);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x358),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x338) + 200))(*(int **)(param_1 + 0x338),1);
    FUN_004095b4(uStack_14,&uStack_20);
    iVar2 = FUN_00404b4c(uStack_20);
    if (0 < iVar2) {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x360),uStack_14);
      (**(code **)(**(int **)(param_1 + 0x32c) + 200))(*(int **)(param_1 + 0x32c),1);
    }
    (**(code **)(**(int **)(param_1 + 0x340) + 200))(*(int **)(param_1 + 0x340),1);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x350),uStack_c);
    *(undefined4 *)(param_1 + 0x3fc) = uStack_18;
  }
  *in_FS_OFFSET = (int)puVar3;
  FUN_00404894(&uStack_20,puVar3,iVar4,&UNK_0067fab8);
  FUN_00404894(&uStack_1c);
  FUN_004048b8(&uStack_14,4);
  return;
}

