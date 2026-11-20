
void choosePersonBtnClick(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_008b83d3;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  uVar3 = 0;
  uVar2 = 0;
  cVar1 = FUN_00887008(*(undefined4 *)PTR_DAT_00a7e164,&uStack_8,&uStack_c,0,0);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3c4),uStack_c);
    FUN_004048e8(param_1 + 0x43c,uStack_8);
  }
  *in_FS_OFFSET = uVar2;
  FUN_004048b8(&uStack_c,2,uVar3,&UNK_008b83da);
  return;
}

