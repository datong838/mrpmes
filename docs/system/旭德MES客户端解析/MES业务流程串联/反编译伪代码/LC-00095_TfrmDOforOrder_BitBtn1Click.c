
void BitBtn1Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined *puStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_0076a08d;
  puStack_18 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_18;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,param_1 + 0x59c,&uStack_8);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x364),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x510) + 200))(*(int **)(param_1 + 0x510),1);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = 0;
  puStack_14 = &UNK_0076a094;
  puStack_18 = &UNK_0076a08c;
  FUN_00404894(&uStack_8,0,puVar1);
  return;
}

