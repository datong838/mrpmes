
void BitBtn1Click(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined1 *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &LAB_00823baf;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x324),uStack_c);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x334),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x380) + 200))(*(int **)(param_1 + 0x380),1);
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = 1;
  puStack_18 = &LAB_00823bb6;
  uStack_1c = 0x823bae;
  FUN_004048b8(&uStack_c,2,puVar1);
  return;
}

