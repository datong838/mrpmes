
void BitBtn3Click(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_00a06991;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  cVar2 = FUN_00a0300c(*(undefined4 *)PTR_DAT_00a7e080,&uStack_8,&uStack_c);
  if (cVar2 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x324) + 200))(*(int **)(param_1 + 0x324),1);
    FUN_004048e8(param_1 + 0x378,uStack_8);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x32c),uStack_c);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_00a06998;
  puStack_18 = &UNK_00a06990;
  FUN_004048b8(&uStack_c,2,puVar1);
  return;
}

