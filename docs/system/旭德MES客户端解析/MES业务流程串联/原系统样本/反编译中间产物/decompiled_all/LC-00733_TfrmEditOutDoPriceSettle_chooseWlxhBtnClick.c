
void chooseWlxhBtnClick(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_009f5c86;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uVar3 = 0;
  uVar2 = 0;
  cVar1 = FUN_005b9188(*(undefined4 *)PTR_DAT_00a7d680,&uStack_c,0,0,0,0,0,0,0,&uStack_10,0,
                       &uStack_8);
  if (cVar1 != '\0') {
    FUN_004048e8(param_1 + 0x430,uStack_c);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x34c),uStack_8);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x340),uStack_c);
  }
  *in_FS_OFFSET = uVar2;
  FUN_004048b8(&uStack_10,3,uVar3,&UNK_009f5c8d);
  return;
}

