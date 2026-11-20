
void BitBtn2Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined *puVar3;
  int iStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_0097f905;
  iStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_1c;
  puVar3 = &UNK_0097f91c;
  puVar2 = &uStack_c;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,param_1 + 0x454,param_1 + 0x450,puVar2,
                       &uStack_8);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x350) + 200))(*(int **)(param_1 + 0x350),1);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x354),*(undefined4 *)(param_1 + 0x454));
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_c,2,puVar3,&UNK_0097f90c);
  return;
}

