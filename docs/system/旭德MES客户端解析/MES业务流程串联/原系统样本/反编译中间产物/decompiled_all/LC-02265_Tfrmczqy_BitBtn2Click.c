
void BitBtn2Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar3;
  undefined *puStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_005eecb1;
  puStack_20 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  uVar3 = 0;
  cVar2 = FUN_0084c7c0(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c,0,&uStack_10);
  if (cVar2 != '\0') {
    FUN_004048e8(param_1 + 0x42c,uStack_8);
    (**(code **)(**(int **)(param_1 + 0x404) + 200))(*(int **)(param_1 + 0x404),1);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x400),uStack_c);
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uVar3;
  puStack_20 = &UNK_005eecb8;
  FUN_004048b8(&uStack_10,3,puVar1);
  return;
}

